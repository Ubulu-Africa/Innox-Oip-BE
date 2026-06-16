import { Response, NextFunction } from 'express';
import { MentorshipService } from '../services/MentorshipService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { z } from 'zod';

const MentorProfileSchema = z.object({
  expertise: z.array(z.string()).optional(),
  industries: z.array(z.string()).optional(),
  languages: z.array(z.string()).optional(),
  maxMentees: z.number().int().min(1).optional(),
  availability: z.record(z.any()).optional(),
  bioExtended: z.string().optional()
});

const CreateMatchSchema = z.object({
  programmeId: z.string().uuid(),
  mentorId: z.string().uuid(),
  menteeId: z.string().uuid(),
  isAiMatched: z.boolean().optional(),
  matchReason: z.string().optional()
});

const DecideMatchSchema = z.object({
  action: z.enum(['accept', 'decline']),
  reason: z.string().optional()
});

const ScheduleSessionSchema = z.object({
  matchId: z.string().uuid(),
  scheduledAt: z.string().datetime(),
  durationMinutes: z.number().int().min(15),
  meetingLink: z.string().url().optional(),
  agenda: z.string().optional(),
  location: z.string().optional(),
  sessionType: z.string().optional()
});

const CompleteSessionSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  feedback: z.string().min(1),
  role: z.enum(['mentor', 'mentee'])
});

const SendMessageSchema = z.object({
  body: z.string().min(1)
});

export class MentorshipController {
  private mentorshipService = new MentorshipService();

  public upsertProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = MentorProfileSchema.parse(req.body);
      const userId = req.user!.id;
      const profile = await this.mentorshipService.upsertMentorProfile(userId, data);
      res.status(200).json(profile);
    } catch (error) {
      next(error);
    }
  };

  public getProfile = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userId = req.params.userId || req.user!.id;
      const profile = await this.mentorshipService.getMentorProfile(userId);
      if (!profile) {
        res.status(404).json({ error: 'Mentor profile not found' });
        return;
      }
      res.status(200).json(profile);
    } catch (error) {
      next(error);
    }
  };

  public match = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = CreateMatchSchema.parse(req.body);
      const match = await this.mentorshipService.createMatch(data.programmeId, data.mentorId, data.menteeId, data.isAiMatched, data.matchReason);
      res.status(201).json(match);
    } catch (error) {
      next(error);
    }
  };

  public listMatches = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { programmeId } = req.query;
      const userId = req.query.userId as string; // Optional filtering

      if (!programmeId || typeof programmeId !== 'string') {
        res.status(400).json({ error: 'programmeId query parameter is required' });
        return;
      }
      const matches = await this.mentorshipService.getMatches(programmeId, userId);
      res.status(200).json(matches);
    } catch (error) {
      next(error);
    }
  };

  public decideMatch = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { matchId } = req.params;
      const data = DecideMatchSchema.parse(req.body);
      const userId = req.user!.id;

      const match = await this.mentorshipService.decideMatch(matchId, userId, data.action, data.reason);
      res.status(200).json(match);
    } catch (error) {
      next(error);
    }
  };

  public schedule = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = ScheduleSessionSchema.parse(req.body);
      const session = await this.mentorshipService.scheduleSession(
        data.matchId,
        new Date(data.scheduledAt),
        data.durationMinutes,
        data.meetingLink,
        data.agenda,
        data.location,
        data.sessionType
      );
      res.status(201).json(session);
    } catch (error) {
      next(error);
    }
  };

  public listSessions = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { matchId } = req.query;
      if (!matchId || typeof matchId !== 'string') {
        res.status(400).json({ error: 'matchId query parameter is required' });
        return;
      }
      const sessions = await this.mentorshipService.getSessions(matchId);
      res.status(200).json(sessions);
    } catch (error) {
      next(error);
    }
  };

  public complete = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { sessionId } = req.params;
      const data = CompleteSessionSchema.parse(req.body);

      const session = await this.mentorshipService.completeSession(sessionId, data.rating || 5, data.feedback, data.role);
      res.status(200).json(session);
    } catch (error) {
      next(error);
    }
  };

  public sendMessage = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { matchId } = req.params;
      const data = SendMessageSchema.parse(req.body);
      const senderId = req.user!.id;

      const message = await this.mentorshipService.sendMessage(matchId, senderId, data.body);
      res.status(201).json(message);
    } catch (error) {
      next(error);
    }
  };

  public getMessages = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { matchId } = req.params;
      const messages = await this.mentorshipService.getMessages(matchId);
      await this.mentorshipService.markMessagesRead(matchId, req.user!.id);
      res.status(200).json(messages);
    } catch (error) {
      next(error);
    }
  };
}
