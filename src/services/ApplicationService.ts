import { Application, IApplication, IApplicationDocument } from '../models/Application.js';
import { Programme } from '../models/Programme.js';
import { ScreeningScore } from '../models/ScreeningScore.js';
import { EvaluationScore } from '../models/EvaluationScore.js';
import { ConsolidationResult } from '../models/ConsolidationResult.js';
import crypto from 'crypto';

export class ApplicationService {
  public async createApplication(input: {
    programmeId: string;
    applicantId: string;
    formResponses: Record<string, any>;
    teamName?: string;
    teamSize?: number;
    city?: string;
    country?: string;
    state?: string;
    sector?: string;
    source?: string;
  }): Promise<IApplication> {
    const programme = await Programme.findOne({ _id: input.programmeId, status: 'active' });
    if (!programme) {
      throw new Error('Target programme is not active or does not exist');
    }

    const now = new Date();
    if (programme.applicationCloseDate && now > programme.applicationCloseDate) {
      throw new Error('Application deadline has passed');
    }

    const existing = await Application.findOne({
      programmeId: input.programmeId,
      applicantId: input.applicantId
    });
    if (existing) {
      throw new Error('You have already submitted an application for this programme');
    }

    const uuid = crypto.randomUUID();
    const newApplication = new Application({
      _id: uuid,
      programmeId: input.programmeId,
      applicantId: input.applicantId,
      status: 'submitted',
      formResponses: input.formResponses,
      teamName: input.teamName,
      teamSize: input.teamSize,
      city: input.city,
      country: input.country,
      state: input.state,
      sector: input.sector,
      source: input.source || 'innox',
      submittedAt: now,
      documents: []
    });

    await newApplication.save();
    return newApplication;
  }

  public async getApplication(id: string): Promise<IApplication | null> {
    return Application.findById(id).populate('applicantId').populate('programmeId');
  }

  public async getProgrammeApplications(programmeId: string, status?: string): Promise<IApplication[]> {
    const query: any = { programmeId };
    if (status) query.status = status;
    return Application.find(query).populate('applicantId');
  }

  public async uploadDocument(applicationId: string, doc: {
    fileName: string;
    fileSize?: number;
    fileType: string;
    storagePath: string;
    documentType?: string;
  }): Promise<IApplicationDocument> {
    const app = await Application.findById(applicationId);
    if (!app) throw new Error('Application not found');

    const id = crypto.randomUUID();
    const newDoc: IApplicationDocument = {
      _id: id,
      documentType: doc.documentType,
      fileName: doc.fileName,
      fileSize: doc.fileSize,
      fileType: doc.fileType,
      storagePath: doc.storagePath,
      uploadedAt: new Date()
    };

    app.documents.push(newDoc);
    await app.save();

    return newDoc;
  }

  public async submitScreeningScore(input: {
    applicationId: string;
    screenerId: string;
    programmeId: string;
    score: number;
    decision: string;
    criteriaScores: Record<string, any>;
    notes?: string;
    authorRole: string;
    isAiGenerated?: boolean;
    aiConfidence?: number;
    aiExplanation?: string;
  }) {
    const scoreId = crypto.randomUUID();
    
    // Upsert logic for screener + application mapping
    const existing = await ScreeningScore.findOne({
      screenerId: input.screenerId,
      applicationId: input.applicationId
    });

    if (existing) {
      existing.score = input.score;
      existing.decision = input.decision;
      existing.criteriaScores = input.criteriaScores;
      existing.notes = input.notes;
      existing.isAiGenerated = input.isAiGenerated;
      existing.aiConfidence = input.aiConfidence;
      existing.aiExplanation = input.aiExplanation;
      await existing.save();
      
      await this.recalculateAverages(input.applicationId, input.programmeId);
      return existing;
    }

    const screening = new ScreeningScore({
      _id: scoreId,
      ...input
    });
    await screening.save();

    // Trigger average calculations
    await this.recalculateAverages(input.applicationId, input.programmeId);
    return screening;
  }

  public async submitEvaluationScore(input: {
    applicationId: string;
    evaluatorId: string;
    programmeId: string;
    totalScore: number;
    criteriaScores: Record<string, any>;
    recommendation?: string;
    strengths?: string;
    weaknesses?: string;
    notes?: string;
  }) {
    const scoreId = crypto.randomUUID();
    const existing = await EvaluationScore.findOne({
      evaluatorId: input.evaluatorId,
      applicationId: input.applicationId
    });

    if (existing) {
      existing.totalScore = input.totalScore;
      existing.criteriaScores = input.criteriaScores;
      existing.recommendation = input.recommendation;
      existing.strengths = input.strengths;
      existing.weaknesses = input.weaknesses;
      existing.notes = input.notes;
      await existing.save();

      await this.recalculateAverages(input.applicationId, input.programmeId);
      return existing;
    }

    const evaluation = new EvaluationScore({
      _id: scoreId,
      ...input
    });
    await evaluation.save();

    await this.recalculateAverages(input.applicationId, input.programmeId);
    return evaluation;
  }

  public async decideConsolidation(input: {
    applicationId: string;
    programmeId: string;
    finalDecision: string;
    decisionReason: string;
    isManualOverride: boolean;
    overrideReason?: string;
    decidedBy: string;
  }) {
    const existing = await ConsolidationResult.findOne({ applicationId: input.applicationId });
    const decidedAt = new Date();

    if (existing) {
      existing.finalDecision = input.finalDecision;
      existing.decisionReason = input.decisionReason;
      existing.isManualOverride = input.isManualOverride;
      existing.overrideReason = input.overrideReason;
      existing.decidedAt = decidedAt;
      existing.decidedBy = input.decidedBy;
      await existing.save();

      // Update parent application status
      await Application.findByIdAndUpdate(input.applicationId, { status: input.finalDecision as any });
      return existing;
    }

    const id = crypto.randomUUID();
    const result = new ConsolidationResult({
      _id: id,
      ...input,
      decidedAt
    });
    await result.save();

    await Application.findByIdAndUpdate(input.applicationId, { status: input.finalDecision as any });
    return result;
  }

  private async recalculateAverages(applicationId: string, programmeId: string): Promise<void> {
    const screeningScores = await ScreeningScore.find({ applicationId });
    const evaluationScores = await EvaluationScore.find({ applicationId });

    const screeningAvg = screeningScores.length > 0
      ? screeningScores.reduce((acc, curr) => acc + (curr.score || 0), 0) / screeningScores.length
      : 0;

    const evaluationAvg = evaluationScores.length > 0
      ? evaluationScores.reduce((acc, curr) => acc + (curr.totalScore || 0), 0) / evaluationScores.length
      : 0;

    const compositeScore = (screeningAvg + evaluationAvg) / 2;

    const existingResult = await ConsolidationResult.findOne({ applicationId });
    if (existingResult) {
      existingResult.screeningAvg = screeningAvg;
      existingResult.evaluationAvg = evaluationAvg;
      existingResult.compositeScore = compositeScore;
      await existingResult.save();
    } else {
      const id = crypto.randomUUID();
      const newResult = new ConsolidationResult({
        _id: id,
        applicationId,
        programmeId,
        screeningAvg,
        evaluationAvg,
        compositeScore,
        finalDecision: 'pending'
      });
      await newResult.save();
    }
  }
}
