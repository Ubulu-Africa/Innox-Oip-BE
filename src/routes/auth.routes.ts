import { Router } from 'express';
import { AuthController } from '../controllers/AuthController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();
const controller = new AuthController();

router.post('/signup', controller.signUp);
router.post('/signin', controller.signIn);
router.get('/me', authenticateToken, controller.getMe);
router.post('/logout', authenticateToken, controller.logOut);
router.post('/request-reset', controller.requestReset);
router.post('/reset-password', controller.resetPassword);
router.post('/verify-email', controller.verifyEmail);

router.post('/signup-from-invitation', controller.signUpFromInvitation);
router.post('/unsubscribe', controller.unsubscribe);

export default router;
