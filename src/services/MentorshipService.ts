import { MentorProfile, IMentorProfile } from '../models/MentorProfile.js';
import { MentorMatch, IMentorMatch } from '../models/MentorMatch.js';
import { MentorSession, IMentorSession } from '../models/MentorSession.js';
import { MentorMessage, IMentorMessage } from '../models/MentorMessage.js';
import crypto from 'crypto';

export class MentorshipService {
  public async upsertMentorProfile(userId: string, data: Partial<IMentorProfile>): Promise<IMentorProfile> {
    const existing = await MentorProfile.findOne({ userId });
    if (existing) {
      Object.assign(existing, data);
      await existing.save();
      return existing;
    }

    const id = crypto.randomUUID();
    const profile = new MentorProfile({
      _id: id,
      userId,
      ...data
    });
    await profile.save();
    return profile;
  }

  public async getMentorProfile(userId: string): Promise<IMentorProfile | null> {
    return MentorProfile.findOne({ userId }).populate('userId');
  }

  public async createMatch(programmeId: string, mentorId: string, menteeId: string, isAiMatched = false, matchReason?: string): Promise<IMentorMatch> {
    const existing = await MentorMatch.findOne({ mentorId, menteeId, programmeId });
    if (existing) {
      throw new Error('This match already exists');
    }

    const id = crypto.randomUUID();
    const match = new MentorMatch({
      _id: id,
      programmeId,
      mentorId,
      menteeId,
      status: 'pending',
      isAiMatched,
      matchReason
    });
    await match.save();
    return match;
  }

  public async getMatches(programmeId: string, userId?: string): Promise<IMentorMatch[]> {
    const query: any = { programmeId };
    if (userId) {
      query.$or = [{ mentorId: userId }, { menteeId: userId }];
    }
    return MentorMatch.find(query).populate('mentorId').populate('menteeId');
  }

  public async decideMatch(matchId: string, deciderId: string, action: 'accept' | 'decline', reason?: string): Promise<IMentorMatch> {
    const match = await MentorMatch.findById(matchId);
    if (!match) throw new Error('Match record not found');

    const now = new Date();
    if (action === 'accept') {
      if (match.mentorId === deciderId) {
        match.mentorAcceptedAt = now;
      } else if (match.menteeId === deciderId) {
        match.menteeAcceptedAt = now;
      }
      
      if (match.mentorAcceptedAt && match.menteeAcceptedAt) {
        match.status = 'active';
      }
    } else {
      match.status = 'declined';
      match.declinedAt = now;
      match.declinedBy = deciderId;
      match.declineReason = reason;
    }

    await match.save();
    return match;
  }

  public async scheduleSession(matchId: string, scheduledAt: Date, durationMinutes: number, meetingLink?: string, agenda?: string, location?: string, sessionType?: string): Promise<IMentorSession> {
    const id = crypto.randomUUID();
    const session = new MentorSession({
      _id: id,
      matchId,
      scheduledAt,
      durationMinutes,
      status: 'scheduled',
      meetingLink,
      agenda,
      location,
      sessionType
    });
    await session.save();
    return session;
  }

  public async getSessions(matchId: string): Promise<IMentorSession[]> {
    return MentorSession.find({ matchId });
  }

  public async completeSession(sessionId: string, rating: number, feedback: string, authorRole: 'mentor' | 'mentee') {
    const session = await MentorSession.findById(sessionId);
    if (!session) throw new Error('Session not found');

    if (authorRole === 'mentor') {
      session.mentorFeedback = feedback;
    } else {
      session.menteeFeedback = feedback;
      session.menteeRating = rating;
    }

    session.status = 'completed';
    await session.save();
    return session;
  }

  public async sendMessage(matchId: string, senderId: string, body: string): Promise<IMentorMessage> {
    const id = crypto.randomUUID();
    const message = new MentorMessage({
      _id: id,
      matchId,
      senderId,
      body,
      createdAt: new Date()
    });
    await message.save();
    return message;
  }

  public async getMessages(matchId: string): Promise<IMentorMessage[]> {
    return MentorMessage.find({ matchId }).sort({ createdAt: 1 });
  }

  public async markMessagesRead(matchId: string, userId: string): Promise<void> {
    await MentorMessage.updateMany(
      { matchId, senderId: { $ne: userId }, readAt: { $exists: false } },
      { readAt: new Date() }
    );
  }
}
