import { Router } from 'express';
import { LmsController } from '../controllers/LmsController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();
const controller = new LmsController();

// Courses
router.post('/courses', authenticateToken, controller.createCourse);
router.get('/courses', authenticateToken, controller.listCourses);
router.post('/courses/:courseId/assign', authenticateToken, controller.assignCourse);

// Modules
router.post('/courses/:courseId/modules', authenticateToken, controller.createModule);
router.get('/courses/:courseId/modules', authenticateToken, controller.listModules);

// Student progress & Submissions
router.put('/modules/:moduleId/progress', authenticateToken, controller.updateProgress);
router.post('/modules/:moduleId/submit', authenticateToken, controller.submit);

// Grading
router.post('/submissions/:submissionId/grade', authenticateToken, controller.grade);
router.get('/modules/:moduleId/submissions', authenticateToken, controller.listSubmissions);

export default router;
