import { Response, NextFunction } from 'express';
import { SuppressedEmail } from '../models/SuppressedEmail.js';
import { EmailUnsubscribeToken } from '../models/EmailUnsubscribeToken.js';
import { EmailSendLog } from '../models/EmailSendLog.js';
import { queueEmail } from '../utils/queue.js';
import { compileEmail } from '../utils/emailTemplates.js';
import crypto from 'crypto';
import { AuthService } from '../services/AuthService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';

export class FunctionsController {
  public invoke = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { name, body = {} } = req.body;

      if (!name) {
        res.status(400).json({ error: 'Function name is required' });
        return;
      }

      // Gate non-public functions
      const publicFunctions = ['signup-from-invitation', 'handle-email-unsubscribe'];
      if (!publicFunctions.includes(name) && !req.user) {
        res.status(401).json({ error: 'Unauthorized: Access token is required for this action' });
        return;
      }

      if (name === 'signup-from-invitation') {
        const { token, email, password } = body;
        const firstName = body.firstName || body.first_name || '';
        const lastName = body.lastName || body.last_name || '';
        const fullName = body.fullName || `${firstName} ${lastName}`.trim();

        if (!token || !email || !password || !fullName) {
          res.status(400).json({ error: 'token, email, password, and first_name/fullName are required' });
          return;
        }

        const authService = new AuthService();
        const result = await authService.signUpFromInvitation(token, email, password, fullName);
        res.status(201).json(result);
        return;
      }

      if (name === 'send-transactional-email') {
        const templateName = body.templateName || body.template_name;
        const recipientEmail = body.recipientEmail || body.recipient_email;
        const templateData = body.templateData || {};
        
        if (!templateName) {
          res.status(400).json({ error: 'templateName is required' });
          return;
        }

        const effectiveRecipient = recipientEmail;
        if (!effectiveRecipient) {
          res.status(400).json({ error: 'recipientEmail is required' });
          return;
        }

        const normalizedEmail = effectiveRecipient.toLowerCase();

        // 1. Check suppression list
        const isSuppressed = await SuppressedEmail.findOne({ _id: normalizedEmail });
        if (isSuppressed) {
          await EmailSendLog.create({
            _id: crypto.randomUUID(),
            messageId: crypto.randomUUID(),
            recipientEmail: effectiveRecipient,
            templateName,
            status: 'suppressed'
          });
          res.status(200).json({ success: false, reason: 'email_suppressed' });
          return;
        }

        // 2. Check unsubscribe token
        let tokenDoc = await EmailUnsubscribeToken.findOne({ email: normalizedEmail });
        let unsubscribeToken: string;

        if (tokenDoc) {
          if (tokenDoc.usedAt) {
            // Already unsubscribed / suppressed
            await EmailSendLog.create({
              _id: crypto.randomUUID(),
              messageId: crypto.randomUUID(),
              recipientEmail: effectiveRecipient,
              templateName,
              status: 'suppressed'
            });
            res.status(200).json({ success: false, reason: 'email_suppressed' });
            return;
          }
          unsubscribeToken = tokenDoc.token;
        } else {
          unsubscribeToken = crypto.randomBytes(32).toString('hex');
          await EmailUnsubscribeToken.create({
            _id: crypto.randomUUID(),
            email: normalizedEmail,
            token: unsubscribeToken
          });
        }

        // 3. Queue the email in BullMQ background queue
        await queueEmail(effectiveRecipient, templateName, templateData);

        res.status(200).json({ success: true });
        return;
      }

      if (name === 'handle-email-unsubscribe') {
        const token = body.token;
        if (!token) {
          res.status(400).json({ error: 'Unsubscribe token is required' });
          return;
        }

        const tokenDoc = await EmailUnsubscribeToken.findOne({ token });
        if (!tokenDoc) {
          res.status(404).json({ error: 'Unsubscribe token not found' });
          return;
        }

        // Update token used status
        tokenDoc.usedAt = new Date();
        await tokenDoc.save();

        // Add to suppression list
        const email = tokenDoc.email.toLowerCase();
        const existingSuppression = await SuppressedEmail.findOne({ _id: email });
        if (!existingSuppression) {
          await SuppressedEmail.create({ _id: email });
        }

        res.status(200).json({ success: true });
        return;
      }

      if (name === 'preview-transactional-email') {
        const templateName = body.templateName || body.template_name;
        const templateData = body.templateData || {};

        if (!templateName) {
          res.status(400).json({ error: 'templateName is required' });
          return;
        }

        const dummyToken = 'preview-token-123456';
        const compiled = compileEmail(templateName, templateData, dummyToken);

        res.status(200).json({
          html: compiled.html,
          subject: compiled.subject
        });
        return;
      }

      res.status(400).json({ error: `Unknown compatibility function: ${name}` });
    } catch (error) {
      next(error);
    }
  };
}
