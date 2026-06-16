import { Router } from 'express';
import { FunctionsController } from '../controllers/FunctionsController.js';
import { authenticateTokenOptional } from '../middleware/auth.js';

const router = Router();
const controller = new FunctionsController();

router.post('/invoke', authenticateTokenOptional, controller.invoke);

export default router;
