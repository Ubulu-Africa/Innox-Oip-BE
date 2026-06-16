import { Response, NextFunction } from 'express';
import { LmsService } from '../services/LmsService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { z } from 'zod';

const CreateCourseSchema = z.object({
  programmeId: z.string().uuid(),
  title: z.string().min(2),
  description: z.string().optional(),
  assignmentMode: z.enum(['all', 'assigned']).optional()
});

const AssignCourseSchema = z.object({
  userId: z.string().uuid()
});

const CreateModuleSchema = z.object({
  title: z.string().min(2),
  contentType: z.enum(['rich_text', 'quiz', 'assignment', 'video', 'file_upload']),
  content: z.record(z.any()).optional(),
  durationMinutes: z.number().int().optional(),
  sortOrder: z.number().int().optional()
});

const UpdateProgressSchema = z.object({
  status: z.enum(['not_started', 'in_progress', 'completed']),
  score: z.number().optional()
});

const SubmitAssignmentSchema = z.object({
  content: z.record(z.any()).optional(),
  fileUrl: z.string().url().optional()
});

const GradeSubmissionSchema = z.object({
  grade: z.number().min(0).max(100),
  feedback: z.string().min(1)
});

export class LmsController {
  private lmsService = new LmsService();

  public createCourse = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = CreateCourseSchema.parse(req.body);
      const course = await this.lmsService.createCourse(data.programmeId, data.title, data.description, data.assignmentMode);
      res.status(201).json(course);
    } catch (error) {
      next(error);
    }
  };

  public listCourses = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { programmeId } = req.query;
      if (!programmeId || typeof programmeId !== 'string') {
        res.status(400).json({ error: 'programmeId query parameter is required' });
        return;
      }
      const courses = await this.lmsService.getCourses(programmeId);
      res.status(200).json(courses);
    } catch (error) {
      next(error);
    }
  };

  public assignCourse = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { courseId } = req.params;
      const data = AssignCourseSchema.parse(req.body);
      const assignedBy = req.user!.id;

      const assignment = await this.lmsService.assignCourse(courseId, data.userId, assignedBy);
      res.status(201).json(assignment);
    } catch (error) {
      next(error);
    }
  };

  public createModule = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { courseId } = req.params;
      const data = CreateModuleSchema.parse(req.body);

      const module = await this.lmsService.createModule(courseId, data.title, data.contentType, data.content, data.durationMinutes, data.sortOrder);
      res.status(201).json(module);
    } catch (error) {
      next(error);
    }
  };

  public listModules = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { courseId } = req.params;
      const modules = await this.lmsService.getModules(courseId);
      res.status(200).json(modules);
    } catch (error) {
      next(error);
    }
  };

  public updateProgress = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { moduleId } = req.params;
      const data = UpdateProgressSchema.parse(req.body);
      const userId = req.user!.id;

      const progress = await this.lmsService.updateProgress(userId, moduleId, data.status, data.score);
      res.status(200).json(progress);
    } catch (error) {
      next(error);
    }
  };

  public submit = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { moduleId } = req.params;
      const data = SubmitAssignmentSchema.parse(req.body);
      const userId = req.user!.id;

      const submission = await this.lmsService.submitAssignment(userId, moduleId, data.content, data.fileUrl);
      res.status(201).json(submission);
    } catch (error) {
      next(error);
    }
  };

  public grade = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { submissionId } = req.params;
      const data = GradeSubmissionSchema.parse(req.body);
      const gradedBy = req.user!.id;

      const graded = await this.lmsService.gradeSubmission(submissionId, data.grade, data.feedback, gradedBy);
      res.status(200).json(graded);
    } catch (error) {
      next(error);
    }
  };

  public listSubmissions = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { moduleId } = req.params;
      const submissions = await this.lmsService.getSubmissions(moduleId);
      res.status(200).json(submissions);
    } catch (error) {
      next(error);
    }
  };
}
