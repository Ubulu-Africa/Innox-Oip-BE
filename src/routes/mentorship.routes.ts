import { Router } from 'express';
import { MentorshipController } from '../controllers/MentorshipController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();
const controller = new MentorshipController();

// Profile management
router.post('/profile', authenticateToken, controller.upsertProfile);
router.get('/profile/:userId?', authenticateToken, controller.getProfile);

// Matchmaking
router.post('/matches', authenticateToken, controller.match);
router.get('/matches', authenticateToken, controller.listMatches);
router.post('/matches/:matchId/decide', authenticateToken, controller.decideMatch);

// Sessions
router.post('/sessions', authenticateToken, controller.schedule);
router.get('/sessions', authenticateToken, controller.listSessions);
router.post('/sessions/:sessionId/complete', authenticateToken, controller.complete);

// Messages
router.post('/matches/:matchId/messages', authenticateToken, controller.sendMessage);
router.get('/matches/:matchId/messages', authenticateToken, controller.getMessages);

export default router;
