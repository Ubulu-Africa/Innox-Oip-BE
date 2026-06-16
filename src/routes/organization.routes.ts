import { Router } from 'express';
import { OrganizationController } from '../controllers/OrganizationController.js';
import { authenticateToken } from '../middleware/auth.js';
import { requireOrgMember } from '../middleware/rbac.js';

const router = Router();
const controller = new OrganizationController();

router.post('/', authenticateToken, controller.create);
router.get('/slug/:slug', controller.getBySlug);
router.get('/:orgId/members', authenticateToken, requireOrgMember(['org_admin', 'org_manager', 'client_admin']), controller.getMembers);
router.post('/:orgId/invite', authenticateToken, requireOrgMember(['org_admin', 'org_manager']), controller.invite);
router.post('/invitations/accept/:token', authenticateToken, controller.acceptInvitation);
router.post('/waitlist', authenticateToken, controller.waitlist);

export default router;
