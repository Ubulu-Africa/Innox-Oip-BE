import { Router } from 'express';
import { UploadController } from '../controllers/UploadController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();
const controller = new UploadController();

router.post('/presigned-url', authenticateToken, controller.getPresignedUrl);

export default router;
