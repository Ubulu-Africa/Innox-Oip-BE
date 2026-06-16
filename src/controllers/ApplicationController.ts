import { Response, NextFunction } from 'express';
import { ApplicationService } from '../services/ApplicationService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { z } from 'zod';

const CreateApplicationSchema = z.object({
  programmeId: z.string().uuid(),
  formResponses: z.record(z.any()),
  teamName: z.string().optional(),
  teamSize: z.number().int().min(1).optional(),
  city: z.string().optional(),
  country: z.string().optional(),
  state: z.string().optional(),
  sector: z.string().optional(),
  source: z.string().optional()
});

const DocumentUploadSchema = z.object({
  fileName: z.string(),
  fileSize: z.number().int().optional(),
  fileType: z.string(),
  storagePath: z.string(),
  documentType: z.string().optional()
});

const ScreeningScoreSchema = z.object({
  programmeId: z.string().uuid(),
  score: z.number().min(0).max(100),
  decision: z.string(),
  criteriaScores: z.record(z.any()),
  notes: z.string().optional(),
  isAiGenerated: z.boolean().optional(),
  aiConfidence: z.number().optional(),
  aiExplanation: z.string().optional()
});

const EvaluationScoreSchema = z.object({
  programmeId: z.string().uuid(),
  totalScore: z.number().min(0),
  criteriaScores: z.record(z.any()),
  recommendation: z.string().optional(),
  strengths: z.string().optional(),
  weaknesses: z.string().optional(),
  notes: z.string().optional()
});

const ConsolidationDecisionSchema = z.object({
  programmeId: z.string().uuid(),
  finalDecision: z.string(),
  decisionReason: z.string(),
  isManualOverride: z.boolean(),
  overrideReason: z.string().optional()
});

export class ApplicationController {
  private applicationService = new ApplicationService();

  public create = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const validatedData = CreateApplicationSchema.parse(req.body);
      const applicantId = req.user!.id;

      const application = await this.applicationService.createApplication({
        ...validatedData,
        applicantId
      });

      res.status(201).json(application);
    } catch (error) {
      next(error);
    }
  };

  public get = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const app = await this.applicationService.getApplication(id);
      if (!app) {
        res.status(404).json({ error: 'Application not found' });
        return;
      }
      res.status(200).json(app);
    } catch (error) {
      next(error);
    }
  };

  public list = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { programmeId } = req.query;
      const status = req.query.status as string;
      if (!programmeId || typeof programmeId !== 'string') {
        res.status(400).json({ error: 'programmeId query parameter is required' });
        return;
      }
      const apps = await this.applicationService.getProgrammeApplications(programmeId, status);
      res.status(200).json(apps);
    } catch (error) {
      next(error);
    }
  };

  public uploadDoc = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const data = DocumentUploadSchema.parse(req.body);
      const doc = await this.applicationService.uploadDocument(id, data);
      res.status(201).json(doc);
    } catch (error) {
      next(error);
    }
  };

  public submitScreening = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id: applicationId } = req.params;
      const data = ScreeningScoreSchema.parse(req.body);
      const screenerId = req.user!.id;

      const score = await this.applicationService.submitScreeningScore({
        ...data,
        applicationId,
        screenerId,
        authorRole: req.user!.role
      });
      res.status(200).json(score);
    } catch (error) {
      next(error);
    }
  };

  public submitEvaluation = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id: applicationId } = req.params;
      const data = EvaluationScoreSchema.parse(req.body);
      const evaluatorId = req.user!.id;

      const score = await this.applicationService.submitEvaluationScore({
        ...data,
        applicationId,
        evaluatorId
      });
      res.status(200).json(score);
    } catch (error) {
      next(error);
    }
  };

  public consolidate = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id: applicationId } = req.params;
      const data = ConsolidationDecisionSchema.parse(req.body);
      const decidedBy = req.user!.id;

      const result = await this.applicationService.decideConsolidation({
        ...data,
        applicationId,
        decidedBy
      });
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };
}
