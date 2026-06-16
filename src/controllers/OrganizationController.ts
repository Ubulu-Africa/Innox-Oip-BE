import { Request, Response, NextFunction } from 'express';
import { OrganizationService } from '../services/OrganizationService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { z } from 'zod';

const CreateOrgSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/)
});

const InviteMemberSchema = z.object({
  email: z.string().email(),
  role: z.enum(['org_admin', 'org_manager', 'client_admin'])
});

const WaitlistSchema = z.object({
  contactName: z.string().min(2),
  contactEmail: z.string().email(),
  orgName: z.string().min(2),
  notes: z.string().optional()
});

export class OrganizationController {
  private orgService = new OrganizationService();

  public create = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = CreateOrgSchema.parse(req.body);
      const creatorId = req.user!.id;
      const org = await this.orgService.createOrganization(data.name, data.slug, creatorId);
      res.status(201).json(org);
    } catch (error) {
      next(error);
    }
  };

  public getBySlug = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { slug } = req.params;
      const org = await this.orgService.getOrgBySlug(slug);
      if (!org) {
        res.status(404).json({ error: 'Organization not found' });
        return;
      }
      res.status(200).json(org);
    } catch (error) {
      next(error);
    }
  };

  public getMembers = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { orgId } = req.params;
      const members = await this.orgService.getOrgMembers(orgId);
      res.status(200).json(members);
    } catch (error) {
      next(error);
    }
  };

  public invite = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { orgId } = req.params;
      const data = InviteMemberSchema.parse(req.body);
      const invitedBy = req.user!.id;
      const invite = await this.orgService.inviteMember(orgId, data.email, data.role, invitedBy);
      res.status(200).json({ message: 'Invitation sent successfully', inviteToken: invite.token });
    } catch (error) {
      next(error);
    }
  };

  public acceptInvitation = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { token } = req.params;
      const userId = req.user!.id;
      await this.orgService.acceptInvite(token, userId);
      res.status(200).json({ message: 'Invitation accepted successfully' });
    } catch (error) {
      next(error);
    }
  };

  public waitlist = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = WaitlistSchema.parse(req.body);
      const userId = req.user!.id;
      const entry = await this.orgService.addToWaitlist(userId, data.contactName, data.contactEmail, data.orgName, data.notes);
      res.status(201).json(entry);
    } catch (error) {
      next(error);
    }
  };
}
