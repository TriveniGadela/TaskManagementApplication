import { Router, RequestHandler } from 'express';
import { dashboardController } from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate as unknown as RequestHandler);
router.get('/stats', dashboardController.getStats);

export default router;
