import { Worker, Job } from 'bullmq';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import { connectRedis } from '../config/redis.js';
import { EmailSendLog } from '../models/EmailSendLog.js';
import { EmailUnsubscribeToken } from '../models/EmailUnsubscribeToken.js';
import { SuppressedEmail } from '../models/SuppressedEmail.js';
import { compileEmail } from '../utils/emailTemplates.js';
import crypto from 'crypto';

dotenv.config();

const connection = connectRedis();
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.mailtrap.io',
  port: Number(process.env.SMTP_PORT) || 2525,
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || ''
  }
});

export function startEmailWorker(): Worker {
  const worker = new Worker('EmailNotificationQueue', async (job: Job) => {
    const { recipientEmail, templateName, templateData, subject: jobSubject } = job.data;
    const messageId = crypto.randomUUID();

    // 1. Log pending email
    await EmailSendLog.create({
      _id: crypto.randomUUID(),
      messageId,
      recipientEmail,
      templateName,
      status: 'pending'
    });

    try {
      const normalizedEmail = recipientEmail.toLowerCase();
      const authCriticalTemplates = ['password-reset', 'welcome-verification'];
      const isAuthCritical = authCriticalTemplates.includes(templateName);

      // 2. Fetch or create unsubscribe token
      let tokenDoc = await EmailUnsubscribeToken.findOne({ email: normalizedEmail });
      let unsubscribeToken = tokenDoc?.token;
      
      if (!unsubscribeToken) {
        unsubscribeToken = crypto.randomBytes(32).toString('hex');
        await EmailUnsubscribeToken.create({
          _id: crypto.randomUUID(),
          email: normalizedEmail,
          token: unsubscribeToken
        });
      }

      // 3. Suppression check for non-critical emails
      if (!isAuthCritical) {
        const isSuppressed = await SuppressedEmail.findOne({ _id: normalizedEmail });
        if (isSuppressed || (tokenDoc && tokenDoc.usedAt)) {
          await EmailSendLog.findOneAndUpdate({ messageId }, { status: 'suppressed' });
          console.log(`Email to ${recipientEmail} suppressed due to unsubscribe or block list.`);
          return;
        }
      }

      // 4. Compile HTML and Subject using our templates compiler
      const { subject, html } = compileEmail(templateName, templateData, unsubscribeToken);

      // 5. Send email via SMTP
      await transporter.sendMail({
        from: '"InnoX Support" <noreply@innox.africa>',
        to: recipientEmail,
        subject: jobSubject || subject,
        html
      });

      // 6. Update audit status to sent
      await EmailSendLog.findOneAndUpdate({ messageId }, { status: 'sent' });
      console.log(`Email successfully delivered to ${recipientEmail}`);
    } catch (error: any) {
      console.error(`Failed to deliver email to ${recipientEmail}:`, error);
      await EmailSendLog.findOneAndUpdate({ messageId }, {
        status: 'failed',
        errorMessage: error.message || 'SMTP delivery failure'
      });
      throw error; // Let BullMQ handle retry policies
    }
  }, { connection: connection as any });

  worker.on('failed', (job, err) => {
    console.error(`Background job ${job?.id} failed with error:`, err);
  });

  return worker;
}
