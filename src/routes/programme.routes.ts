import { Router } from 'express';
import { ProgrammeController } from '../controllers/ProgrammeController.js';
import { authenticateToken } from '../middleware/auth.js';
import { requireProgrammeAccess } from '../middleware/rbac.js';

const router = Router();
const controller = new ProgrammeController();

router.post('/', authenticateToken, controller.create);
router.get('/:id', authenticateToken, controller.get);
router.get('/public/:orgSlug/:programmeSlug', controller.getBySlug);
router.put('/:id', authenticateToken, requireProgrammeAccess(['programme_manager']), controller.update);

// Team management routes
router.get('/:id/team', authenticateToken, requireProgrammeAccess(['programme_manager', 'screener', 'evaluator', 'viewer']), controller.getTeam);
router.post('/:id/team', authenticateToken, requireProgrammeAccess(['programme_manager']), controller.addTeam);

// Approvals & Grants routes
router.post('/:id/approvals', authenticateToken, controller.requestApproval);
router.post('/approvals/:approvalId/decide', authenticateToken, controller.decideApproval);

// Preferences routes
router.post('/:id/preferences', authenticateToken, controller.savePreferences);
router.get('/:id/preferences', authenticateToken, controller.getPreferences);

export default router;
