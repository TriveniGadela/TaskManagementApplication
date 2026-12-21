import { Router, RequestHandler } from 'express';
import { notificationController } from '../controllers/notification.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { commentIdParamSchema } from '../validators/comment.validator';

const router = Router();

router.use(authenticate as unknown as RequestHandler);
router.get('/', notificationController.list);
router.patch('/read-all', notificationController.markAllAsRead);
router.patch(
  '/:id/read',
  validate(commentIdParamSchema, 'params'),
  notificationController.markAsRead
);

export default router;
