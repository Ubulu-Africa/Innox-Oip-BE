import { Router } from 'express';
import { AdminController } from '../controllers/AdminController.js';
import { authenticateToken } from '../middleware/auth.js';
import { requirePlatformRole } from '../middleware/rbac.js';

const router = Router();
const controller = new AdminController();

// Only super_admin and admin roles can hit these endpoints
router.get('/analytics', authenticateToken, requirePlatformRole(['super_admin', 'admin']), controller.getAnalytics);
router.get('/users', authenticateToken, requirePlatformRole(['super_admin', 'admin']), controller.getUsers);
router.get('/organizations', authenticateToken, requirePlatformRole(['super_admin', 'admin']), controller.getOrgs);
router.post('/access-grants', authenticateToken, requirePlatformRole(['super_admin', 'admin']), controller.grantAccess);
router.get('/access-requests', authenticateToken, requirePlatformRole(['super_admin', 'admin']), controller.getAccessRequests);

export default router;
