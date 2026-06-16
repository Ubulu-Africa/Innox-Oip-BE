import { Programme, IProgramme } from '../models/Programme.js';
import { ProgrammeTeam } from '../models/ProgrammeTeam.js';
import { ProgrammeApproval } from '../models/ProgrammeApproval.js';
import { UserTablePreference } from '../models/UserTablePreference.js';
import crypto from 'crypto';

export class ProgrammeService {
  public async createProgramme(orgId: string, title: string, slug: string, product: 'Quest' | 'Propel', creatorId: string): Promise<IProgramme> {
    const existing = await Programme.findOne({ orgId, slug: slug.toLowerCase() });
    if (existing) {
      throw new Error('Programme slug already exists for this organization');
    }

    const id = crypto.randomUUID();
    const programme = new Programme({
      _id: id,
      orgId,
      title,
      slug: slug.toLowerCase(),
      product,
      status: 'draft',
      isPublished: false,
      settings: {}
    });
    await programme.save();

    // The creator becomes the programme manager
    const memberId = crypto.randomUUID();
    const newTeamMember = new ProgrammeTeam({
      _id: memberId,
      programmeId: id,
      userId: creatorId,
      role: 'programme_manager',
      status: 'active'
    });
    await newTeamMember.save();

    return programme;
  }

  public async getProgramme(id: string): Promise<IProgramme | null> {
    return Programme.findById(id).populate('orgId');
  }

  public async getProgrammeBySlug(orgSlug: string, programmeSlug: string): Promise<IProgramme | null> {
    // Requires lookup on Org slug
    const programme = await Programme.findOne({ slug: programmeSlug.toLowerCase() })
      .populate({
        path: 'orgId',
        match: { slug: orgSlug.toLowerCase() }
      });
    
    if (programme && (programme.orgId as any)) {
      return programme;
    }
    return null;
  }

  public async getOrgProgrammes(orgId: string): Promise<IProgramme[]> {
    return Programme.find({ orgId });
  }

  public async updateProgramme(id: string, updates: Partial<IProgramme>): Promise<IProgramme | null> {
    return Programme.findByIdAndUpdate(id, updates, { new: true });
  }

  public async addTeamMember(programmeId: string, userId: string, role: 'screener' | 'evaluator' | 'programme_manager' | 'viewer', invitedBy: string) {
    const id = crypto.randomUUID();
    const teamMember = new ProgrammeTeam({
      _id: id,
      programmeId,
      userId,
      role,
      status: 'pending',
      invitedBy
    });
    await teamMember.save();
    return teamMember;
  }

  public async getProgrammeTeam(programmeId: string) {
    return ProgrammeTeam.find({ programmeId }).populate('userId');
  }

  public async requestApproval(programmeId: string, requestedBy: string) {
    const id = crypto.randomUUID();
    const approval = new ProgrammeApproval({
      _id: id,
      programmeId,
      requestedBy,
      decision: 'pending'
    });
    await approval.save();
    return approval;
  }

  public async decideApproval(approvalId: string, decision: 'approved' | 'rejected', comments: string, approverId: string) {
    const approval = await ProgrammeApproval.findById(approvalId);
    if (!approval) throw new Error('Approval request not found');

    approval.decision = decision;
    approval.comments = comments;
    approval.approverId = approverId;
    approval.decidedAt = new Date();
    await approval.save();

    // If approved, set programme status to active
    if (decision === 'approved') {
      await Programme.findByIdAndUpdate(approval.programmeId, { status: 'active', isPublished: true });
    }

    return approval;
  }

  public async saveTablePreferences(userId: string, programmeId: string, tab: string, fields: any[]) {
    const existing = await UserTablePreference.findOne({ userId, programmeId, tab });
    if (existing) {
      existing.visibleFieldIds = fields;
      await existing.save();
      return existing;
    }

    const id = crypto.randomUUID();
    const preference = new UserTablePreference({
      _id: id,
      userId,
      programmeId,
      tab,
      visibleFieldIds: fields
    });
    await preference.save();
    return preference;
  }

  public async getTablePreferences(userId: string, programmeId: string, tab: string) {
    return UserTablePreference.findOne({ userId, programmeId, tab });
  }
}
