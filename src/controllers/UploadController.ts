import { Response, NextFunction } from 'express';
import { UploadService } from '../services/UploadService.js';
import { AuthenticatedRequest } from '../middleware/auth.js';
import { z } from 'zod';

const PresignedUrlSchema = z.object({
  fileName: z.string().min(1),
  fileType: z.string().min(1),
  folder: z.enum(['documents', 'logos', 'submissions', 'avatars']).optional()
});

export class UploadController {
  private uploadService = new UploadService();

  public getPresignedUrl = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = PresignedUrlSchema.parse(req.body);
      const result = await this.uploadService.getPresignedUploadUrl(data.fileName, data.fileType, data.folder);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };
}
