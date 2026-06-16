import { Request, Response, NextFunction } from 'express';
import { ProgrammeService } from '../services/ProgrammeService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { z } from 'zod';

const CreateProgrammeSchema = z.object({
  orgId: z.string().uuid(),
  title: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  product: z.enum(['Quest', 'Propel'])
});

const UpdateProgrammeSchema = z.object({
  title: z.string().min(2).optional(),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/).optional(),
  status: z.enum(['draft', 'active', 'archived']).optional(),
  description: z.string().optional(),
  applicationFormSchema: z.record(z.any()).optional(),
  evaluationCriteria: z.record(z.any()).optional(),
  accessConfig: z.record(z.any()).optional(),
  visibility: z.enum(['public', 'private', 'restricted']).optional(),
  isPublished: z.boolean().optional(),
  maxApplications: z.number().int().optional(),
  applicationOpenDate: z.string().datetime().optional(),
  applicationCloseDate: z.string().datetime().optional(),
  programmeStartDate: z.string().datetime().optional(),
  programmeEndDate: z.string().datetime().optional(),
  coverImageUrl: z.string().url().optional(),
  themeColor: z.string().optional(),
  settings: z.record(z.any()).optional()
});

const AddTeamMemberSchema = z.object({
  userId: z.string().uuid(),
  role: z.enum(['screener', 'evaluator', 'programme_manager', 'viewer'])
});

const DecideApprovalSchema = z.object({
  decision: z.enum(['approved', 'rejected']),
  comments: z.string().min(1)
});

const TablePreferenceSchema = z.object({
  tab: z.string(),
  fields: z.array(z.any())
});

export class ProgrammeController {
  private progService = new ProgrammeService();

  public create = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = CreateProgrammeSchema.parse(req.body);
      const creatorId = req.user!.id;
      const prog = await this.progService.createProgramme(data.orgId, data.title, data.slug, data.product, creatorId);
      res.status(201).json(prog);
    } catch (error) {
      next(error);
    }
  };

  public get = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const prog = await this.progService.getProgramme(id);
      if (!prog) {
        res.status(404).json({ error: 'Programme not found' });
        return;
      }
      res.status(200).json(prog);
    } catch (error) {
      next(error);
    }
  };

  public getBySlug = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { orgSlug, programmeSlug } = req.params;
      const prog = await this.progService.getProgrammeBySlug(orgSlug, programmeSlug);
      if (!prog) {
        res.status(404).json({ error: 'Programme not found for specified organization' });
        return;
      }
      res.status(200).json(prog);
    } catch (error) {
      next(error);
    }
  };

  public update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const data = UpdateProgrammeSchema.parse(req.body);
      
      const updatedData = { ...data } as any;
      if (data.applicationOpenDate) updatedData.applicationOpenDate = new Date(data.applicationOpenDate);
      if (data.applicationCloseDate) updatedData.applicationCloseDate = new Date(data.applicationCloseDate);
      if (data.programmeStartDate) updatedData.programmeStartDate = new Date(data.programmeStartDate);
      if (data.programmeEndDate) updatedData.programmeEndDate = new Date(data.programmeEndDate);

      const prog = await this.progService.updateProgramme(id, updatedData);
      res.status(200).json(prog);
    } catch (error) {
      next(error);
    }
  };

  public getTeam = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id: programmeId } = req.params;
      const team = await this.progService.getProgrammeTeam(programmeId);
      res.status(200).json(team);
    } catch (error) {
      next(error);
    }
  };

  public addTeam = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id: programmeId } = req.params;
      const data = AddTeamMemberSchema.parse(req.body);
      const invitedBy = req.user!.id;
      const member = await this.progService.addTeamMember(programmeId, data.userId, data.role, invitedBy);
      res.status(201).json(member);
    } catch (error) {
      next(error);
    }
  };

  public requestApproval = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id: programmeId } = req.params;
      const userId = req.user!.id;
      const request = await this.progService.requestApproval(programmeId, userId);
      res.status(201).json(request);
    } catch (error) {
      next(error);
    }
  };

  public decideApproval = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { approvalId } = req.params;
      const data = DecideApprovalSchema.parse(req.body);
      const approverId = req.user!.id;
      const approval = await this.progService.decideApproval(approvalId, data.decision, data.comments, approverId);
      res.status(200).json(approval);
    } catch (error) {
      next(error);
    }
  };

  public savePreferences = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id: programmeId } = req.params;
      const data = TablePreferenceSchema.parse(req.body);
      const userId = req.user!.id;
      const pref = await this.progService.saveTablePreferences(userId, programmeId, data.tab, data.fields);
      res.status(200).json(pref);
    } catch (error) {
      next(error);
    }
  };

  public getPreferences = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id: programmeId } = req.params;
      const { tab } = req.query;
      const userId = req.user!.id;
      if (!tab || typeof tab !== 'string') {
        res.status(400).json({ error: 'tab query parameter is required' });
        return;
      }
      const pref = await this.progService.getTablePreferences(userId, programmeId, tab);
      res.status(200).json(pref || { visibleFieldIds: [] });
    } catch (error) {
      next(error);
    }
  };
}
