import { User } from '../models/User.js';
import { UserProfile } from '../models/UserProfile.js';
import { OrgMember } from '../models/OrgMember.js';
import { ProgrammeTeam } from '../models/ProgrammeTeam.js';
import { PlatformRole } from '../models/PlatformRole.js';
import { Application } from '../models/Application.js';
import { Invitation } from '../models/Invitation.js';
import { EmailUnsubscribeToken } from '../models/EmailUnsubscribeToken.js';
import { SuppressedEmail } from '../models/SuppressedEmail.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { connectRedis } from '../config/redis.js';
import { queueEmail } from '../utils/queue.js';

const redis = connectRedis();

export interface AuthPayload {
  token: string;
  user: {
    id: string;
    email: string;
    role: string;
  };
}

export class AuthService {
  private jwtSecret = process.env.JWT_SECRET || 'super_secret_jwt_key_change_me_in_production';

  public async signUp(email: string, password: string, fullName: string, intent?: string, userMetadata?: Record<string, any>): Promise<AuthPayload> {
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw new Error('Email is already registered');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const userId = crypto.randomUUID();

    const normalizedEmail = email.toLowerCase().trim();
    let initialRole = 'user';
    if (normalizedEmail.endsWith('@ubulu.africa') || [
      'odiong@ubulu.africa',
      'josh@ubulu.africa',
      'ola@ubulu.africa',
      'liz@ubulu.africa',
      'tobi@ubulu.africa',
      'mia@ubulu.africa'
    ].includes(normalizedEmail)) {
      const adminCount = await User.countDocuments({ role: { $in: ['super_admin', 'admin'] } });
      initialRole = adminCount === 0 ? 'super_admin' : 'admin';
    }

    // 1. Create primary credentials doc
    const newUser = new User({
      _id: userId,
      email: email.toLowerCase(),
      passwordHash,
      role: initialRole,
      userMetadata: userMetadata || {}
    });
    await newUser.save();

    // 2. Create profile doc
    const newProfile = new UserProfile({
      _id: userId,
      email: email.toLowerCase(),
      fullName,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    await newProfile.save();

    if (initialRole !== 'user') {
      await PlatformRole.findOneAndUpdate(
        { userId },
        { _id: crypto.randomUUID(), userId, role: initialRole },
        { upsert: true }
      );
    }

    const token = jwt.sign({
      id: userId,
      email: newUser.email,
      role: newUser.role,
      user_metadata: newUser.userMetadata || {}
    }, this.jwtSecret, { expiresIn: '7d' });

    // Queue welcome verification email asynchronously via BullMQ
    const siteUrl = process.env.SITE_URL || 'https://innoxoip.lovable.app';
    const verificationUrl = `${siteUrl}/verify-email?token=${token}`;
    queueEmail(newUser.email, 'welcome-verification', {
      contactName: fullName,
      verificationUrl
    }).catch(err => console.error('Failed to queue welcome email:', err));

    return {
      token,
      user: {
        id: userId,
        email: newUser.email,
        role: newUser.role
      }
    };
  }

  public async signIn(email: string, password: string): Promise<AuthPayload> {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      throw new Error('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid email or password');
    }

    // Auto-bootstrap admin role for whitelisted emails if not already done
    const normalizedEmail = email.toLowerCase().trim();
    if (normalizedEmail.endsWith('@ubulu.africa') || [
      'odiong@ubulu.africa',
      'josh@ubulu.africa',
      'ola@ubulu.africa',
      'liz@ubulu.africa',
      'tobi@ubulu.africa',
      'mia@ubulu.africa'
    ].includes(normalizedEmail)) {
      const adminCount = await User.countDocuments({ role: { $in: ['super_admin', 'admin'] } });
      const targetRole = adminCount === 0 || user.role === 'super_admin' ? 'super_admin' : 'admin';

      if (user.role !== targetRole) {
        user.role = targetRole;
        await user.save();
      }

      const hasPlatformRole = await PlatformRole.findOne({ userId: user._id });
      if (!hasPlatformRole) {
        await PlatformRole.findOneAndUpdate(
          { userId: user._id },
          { _id: crypto.randomUUID(), userId: user._id, role: targetRole },
          { upsert: true }
        );
      }
    }

    const token = jwt.sign({
      id: user._id,
      email: user.email,
      role: user.role,
      user_metadata: user.userMetadata || {}
    }, this.jwtSecret, { expiresIn: '7d' });

    return {
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role
      }
    };
  }

  public async getRoleSummary(userId: string) {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');

    const profile = await UserProfile.findById(userId);
    if (!profile) throw new Error('UserProfile not found');

    const platformRole = await PlatformRole.findOne({ userId });
    const isPlatformAdmin = user.role === 'super_admin' || user.role === 'admin' || !!platformRole;

    const orgMemberships = await OrgMember.find({ userId });
    const isOperator = orgMemberships.some(om => om.role === 'org_admin' || om.role === 'org_manager');
    const isClient = orgMemberships.some(om => om.role === 'client_admin');

    const hasTeamRole = await ProgrammeTeam.findOne({ userId });
    const isTeamMember = !!hasTeamRole;

    const hasApp = await Application.findOne({ applicantId: userId, source: { $ne: 'imported' } });
    const isApplicant = !!hasApp;

    return {
      userId,
      fullName: profile.fullName,
      email: profile.email,
      isPlatformAdmin,
      isOperator,
      isTeamMember,
      isClient,
      isApplicant,
      orgIds: orgMemberships.map(m => m.orgId)
    };
  }

  public async logOut(token: string): Promise<void> {
    // Expire/Blacklist token for 7 days
    await redis.setex(`blacklist:${token}`, 7 * 24 * 3600, 'true');
  }

  public async requestPasswordReset(email: string): Promise<string> {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      throw new Error('User not found');
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    // Save to Redis cache for 1 hour TTL
    await redis.setex(`reset:${resetToken}`, 3600, user._id);

    // Get user profile for name
    const profile = await UserProfile.findById(user._id);
    const siteUrl = process.env.SITE_URL || 'https://innoxoip.lovable.app';
    const resetUrl = `${siteUrl}/reset-password?token=${resetToken}`;

    // Queue email dispatch asynchronously via BullMQ
    await queueEmail(user.email, 'password-reset', {
      contactName: profile?.fullName || 'User',
      resetUrl
    }).catch(err => console.error('Failed to queue password reset email:', err));

    return resetToken;
  }

  public async resetPassword(resetToken: string, newPassword: string): Promise<void> {
    const userId = await redis.get(`reset:${resetToken}`);
    if (!userId) {
      throw new Error('Invalid or expired reset token');
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User account not found');
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();

    await redis.del(`reset:${resetToken}`);
  }

  public async signUpFromInvitation(token: string, email: string, password: string, fullName: string): Promise<AuthPayload> {
    const invite = await Invitation.findOne({ token, status: 'pending' });
    if (!invite) throw new Error('Invitation link not found, expired, or already used');

    if (invite.email.toLowerCase() !== email.toLowerCase()) {
      throw new Error('This invitation was sent to a different email address');
    }

    const payload = await this.signUp(email, password, fullName);

    if (invite.orgId) {
      const memberId = crypto.randomUUID();
      const newMember = new OrgMember({
        _id: memberId,
        orgId: invite.orgId,
        userId: payload.user.id,
        role: invite.role as any,
        joinedAt: new Date()
      });
      await newMember.save();
    } else if (invite.programmeId) {
      const memberId = crypto.randomUUID();
      const teamMember = new ProgrammeTeam({
        _id: memberId,
        programmeId: invite.programmeId,
        userId: payload.user.id,
        role: invite.role as any,
        status: 'accepted'
      });
      await teamMember.save();
    }

    invite.status = 'accepted';
    await invite.save();

    return payload;
  }

  public async verifyEmail(token: string): Promise<void> {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as any;
      const userId = decoded.id;
      const user = await User.findById(userId);
      if (!user) {
        throw new Error('User not found');
      }
      user.emailConfirmedAt = new Date();
      await user.save();
    } catch (err: any) {
      throw new Error(err.message || 'Invalid or expired verification token');
    }
  }

  public async unsubscribeEmail(token: string): Promise<void> {
    const unsubToken = await EmailUnsubscribeToken.findOne({ token });
    if (!unsubToken) throw new Error('Invalid unsubscribe link');
    if (unsubToken.usedAt) return;

    unsubToken.usedAt = new Date();
    await unsubToken.save();

    await SuppressedEmail.findOneAndUpdate(
      { _id: unsubToken.email.toLowerCase() },
      { createdAt: new Date() },
      { upsert: true }
    );
  }
}
