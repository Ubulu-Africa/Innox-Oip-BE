import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/AuthService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { z } from 'zod';

const SignUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  fullName: z.string().min(2),
  intent: z.string().optional(),
  userMetadata: z.record(z.any()).optional()
});

const SignInSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

const RequestResetSchema = z.object({
  email: z.string().email()
});

const ResetPasswordSchema = z.object({
  token: z.string(),
  newPassword: z.string().min(6)
});

const SignUpFromInvitationSchema = z.object({
  token: z.string(),
  email: z.string().email(),
  password: z.string().min(6),
  fullName: z.string().min(2)
});

const UnsubscribeSchema = z.object({
  token: z.string()
});

const VerifyEmailSchema = z.object({
  token: z.string()
});

export class AuthController {
  private authService = new AuthService();

  public signUp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = SignUpSchema.parse(req.body);
      const result = await this.authService.signUp(data.email, data.password, data.fullName, data.intent, data.userMetadata);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  };

  public signIn = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = SignInSchema.parse(req.body);
      const result = await this.authService.signIn(data.email, data.password);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  public getMe = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.user!.id;
      const roleSummary = await this.authService.getRoleSummary(userId);
      res.status(200).json(roleSummary);
    } catch (error) {
      next(error);
    }
  };

  public logOut = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authHeader = req.headers['authorization'];
      const token = authHeader && authHeader.split(' ')[1];
      if (token) {
        await this.authService.logOut(token);
      }
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };

  public requestReset = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = RequestResetSchema.parse(req.body);
      const resetToken = await this.authService.requestPasswordReset(data.email);
      // In production, trigger SMTP worker to send email. For now, return resetToken.
      res.status(200).json({ message: 'Password reset link generated successfully', token: resetToken });
    } catch (error) {
      next(error);
    }
  };

  public resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = ResetPasswordSchema.parse(req.body);
      await this.authService.resetPassword(data.token, data.newPassword);
      res.status(200).json({ message: 'Password has been reset successfully' });
    } catch (error) {
      next(error);
    }
  };

  public signUpFromInvitation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = SignUpFromInvitationSchema.parse(req.body);
      const result = await this.authService.signUpFromInvitation(data.token, data.email, data.password, data.fullName);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  };

  public unsubscribe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = UnsubscribeSchema.parse(req.body);
      await this.authService.unsubscribeEmail(data.token);
      res.status(200).json({ message: 'You have been successfully unsubscribed from notifications' });
    } catch (error) {
      next(error);
    }
  };

  public verifyEmail = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = VerifyEmailSchema.parse(req.body);
      await this.authService.verifyEmail(data.token);
      res.status(200).json({ message: 'Email verified successfully' });
    } catch (error) {
      next(error);
    }
  };
}
