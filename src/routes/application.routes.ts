import { Router } from 'express';
import { ApplicationController } from '../controllers/ApplicationController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();
const controller = new ApplicationController();

router.post('/', authenticateToken, controller.create);
router.get('/:id', authenticateToken, controller.get);
router.get('/', authenticateToken, controller.list);
router.post('/:id/documents', authenticateToken, controller.uploadDoc);

// Scoring endpoints
router.post('/:id/screening', authenticateToken, controller.submitScreening);
router.post('/:id/evaluation', authenticateToken, controller.submitEvaluation);
router.post('/:id/consolidate', authenticateToken, controller.consolidate);

export default router;
