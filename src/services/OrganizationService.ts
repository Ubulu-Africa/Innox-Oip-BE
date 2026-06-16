import { Organization, IOrganization } from '../models/Organization.js';
import { OrgMember } from '../models/OrgMember.js';
import { Invitation } from '../models/Invitation.js';
import { UserProfile } from '../models/UserProfile.js';
import { PremiumWaitlist } from '../models/PremiumWaitlist.js';
import crypto from 'crypto';

export class OrganizationService {
  public async createOrganization(name: string, slug: string, creatorId: string): Promise<IOrganization> {
    const existing = await Organization.findOne({ slug: slug.toLowerCase() });
    if (existing) {
      throw new Error('Organization slug already exists');
    }

    const orgId = crypto.randomUUID();
    const organization = new Organization({
      _id: orgId,
      name,
      slug: slug.toLowerCase(),
      tier: 'free',
      verificationStatus: 'pending'
    });
    await organization.save();

    // The creator becomes the org_admin
    const memberId = crypto.randomUUID();
    const newMember = new OrgMember({
      _id: memberId,
      orgId,
      userId: creatorId,
      role: 'org_admin',
      joinedAt: new Date()
    });
    await newMember.save();

    return organization;
  }

  public async getOrgBySlug(slug: string): Promise<IOrganization | null> {
    return Organization.findOne({ slug: slug.toLowerCase() });
  }

  public async getOrgMembers(orgId: string) {
    const memberships = await OrgMember.find({ orgId }).populate('userId');
    return memberships;
  }

  public async inviteMember(orgId: string, email: string, role: 'org_admin' | 'org_manager' | 'client_admin', invitedById: string) {
    const inviteId = crypto.randomUUID();
    const token = crypto.randomBytes(32).toString('hex');

    const invitation = new Invitation({
      _id: inviteId,
      orgId,
      email: email.toLowerCase(),
      role,
      token,
      status: 'pending',
      invitedBy: invitedById,
      expiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000) // 7 days expiration
    });

    await invitation.save();
    return invitation;
  }

  public async acceptInvite(token: string, userId: string): Promise<void> {
    const invite = await Invitation.findOne({ token, status: 'pending' });
    if (!invite) {
      throw new Error('Invitation not found or already redeemed');
    }

    if (invite.expiresAt && new Date() > invite.expiresAt) {
      invite.status = 'expired';
      await invite.save();
      throw new Error('Invitation token has expired');
    }

    const memberId = crypto.randomUUID();
    const newMember = new OrgMember({
      _id: memberId,
      orgId: invite.orgId!,
      userId,
      role: invite.role as any,
      joinedAt: new Date()
    });
    await newMember.save();

    invite.status = 'accepted';
    await invite.save();
  }

  public async addToWaitlist(userId: string, name: string, email: string, orgName: string, notes?: string) {
    const id = crypto.randomUUID();
    const entry = new PremiumWaitlist({
      _id: id,
      userId,
      contactName: name,
      contactEmail: email.toLowerCase(),
      orgName,
      interestNotes: notes,
      status: 'pending'
    });
    await entry.save();
    return entry;
  }
}
