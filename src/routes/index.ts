import { Router } from 'express';
import authRoutes from './auth.routes.js';
import organizationRoutes from './organization.routes.js';
import programmeRoutes from './programme.routes.js';
import applicationRoutes from './application.routes.js';
import mentorshipRoutes from './mentorship.routes.js';
import lmsRoutes from './lms.routes.js';
import adminRoutes from './admin.routes.js';
import uploadRoutes from './upload.routes.js';
import dbRoutes from './db.routes.js';
import functionsRoutes from './functions.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/organizations', organizationRoutes);
router.use('/programmes', programmeRoutes);
router.use('/applications', applicationRoutes);
router.use('/mentorship', mentorshipRoutes);
router.use('/lms', lmsRoutes);
router.use('/admin', adminRoutes);
router.use('/uploads', uploadRoutes);
router.use('/db', dbRoutes);
router.use('/functions', functionsRoutes);

export default router;
