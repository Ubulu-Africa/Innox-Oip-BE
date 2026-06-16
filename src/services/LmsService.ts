import { LmsCourse, ILmsCourse } from '../models/LmsCourse.js';
import { LmsCourseAssignment } from '../models/LmsCourseAssignment.js';
import { LmsModule, ILmsModule } from '../models/LmsModule.js';
import { LmsProgress, ILmsProgress } from '../models/LmsProgress.js';
import { LmsSubmission, ILmsSubmission } from '../models/LmsSubmission.js';
import crypto from 'crypto';

export class LmsService {
  public async createCourse(programmeId: string, title: string, description?: string, assignmentMode: 'all' | 'assigned' = 'all'): Promise<ILmsCourse> {
    const id = crypto.randomUUID();
    const course = new LmsCourse({
      _id: id,
      programmeId,
      title,
      description,
      assignmentMode
    });
    await course.save();
    return course;
  }

  public async getCourses(programmeId: string): Promise<ILmsCourse[]> {
    return LmsCourse.find({ programmeId }).sort({ sortOrder: 1 });
  }

  public async assignCourse(courseId: string, userId: string, assignedBy: string) {
    const id = crypto.randomUUID();
    const assignment = new LmsCourseAssignment({
      _id: id,
      courseId,
      userId,
      assignedBy
    });
    await assignment.save();
    return assignment;
  }

  public async createModule(courseId: string, title: string, contentType: ILmsModule['contentType'], content?: Record<string, any>, durationMinutes?: number, sortOrder?: number): Promise<ILmsModule> {
    const id = crypto.randomUUID();
    const module = new LmsModule({
      _id: id,
      courseId,
      title,
      contentType,
      content,
      durationMinutes,
      isPublished: false,
      sortOrder
    });
    await module.save();
    return module;
  }

  public async getModules(courseId: string): Promise<ILmsModule[]> {
    return LmsModule.find({ courseId }).sort({ sortOrder: 1 });
  }

  public async getModule(id: string): Promise<ILmsModule | null> {
    return LmsModule.findById(id);
  }

  public async updateProgress(userId: string, moduleId: string, status: 'not_started' | 'in_progress' | 'completed', score?: number): Promise<ILmsProgress> {
    const existing = await LmsProgress.findOne({ userId, moduleId });
    if (existing) {
      existing.status = status;
      if (score !== undefined) existing.score = score;
      if (status === 'completed') existing.completedAt = new Date();
      await existing.save();
      return existing;
    }

    const id = crypto.randomUUID();
    const progress = new LmsProgress({
      _id: id,
      userId,
      moduleId,
      status,
      score,
      completedAt: status === 'completed' ? new Date() : undefined
    });
    await progress.save();
    return progress;
  }

  public async getProgress(userId: string, moduleId: string): Promise<ILmsProgress | null> {
    return LmsProgress.findOne({ userId, moduleId });
  }

  public async submitAssignment(userId: string, moduleId: string, submissionContent?: Record<string, any>, fileUrl?: string): Promise<ILmsSubmission> {
    const existing = await LmsSubmission.findOne({ userId, moduleId });
    const version = existing ? (existing.version || 1) + 1 : 1;

    if (existing) {
      existing.content = submissionContent;
      existing.fileUrl = fileUrl;
      existing.version = version;
      existing.submittedAt = new Date();
      await existing.save();
      return existing;
    }

    const id = crypto.randomUUID();
    const submission = new LmsSubmission({
      _id: id,
      userId,
      moduleId,
      content: submissionContent,
      fileUrl,
      version
    });
    await submission.save();

    // Automatically set module progress to completed upon quiz/assignment submission
    await this.updateProgress(userId, moduleId, 'completed');

    return submission;
  }

  public async gradeSubmission(submissionId: string, grade: number, feedback: string, gradedBy: string): Promise<ILmsSubmission> {
    const submission = await LmsSubmission.findById(submissionId);
    if (!submission) throw new Error('Submission not found');

    submission.grade = grade;
    submission.feedback = feedback;
    submission.gradedBy = gradedBy;
    submission.gradedAt = new Date();
    await submission.save();

    // Optionally update user progress scores
    await this.updateProgress(submission.userId, submission.moduleId, 'completed', grade);

    return submission;
  }

  public async getSubmissions(moduleId: string): Promise<ILmsSubmission[]> {
    return LmsSubmission.find({ moduleId }).populate('userId');
  }
}
