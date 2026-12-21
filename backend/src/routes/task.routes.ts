import { Router, RequestHandler } from 'express';
import { commentController } from '../controllers/comment.controller';
import { taskController } from '../controllers/task.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createCommentSchema } from '../validators/comment.validator';
import {
  assignTaskSchema,
  createTaskSchema,
  taskIdParamSchema,
  taskQuerySchema,
  updateTaskSchema,
  updateTaskStatusSchema,
} from '../validators/task.validator';

const router = Router();

router.use(authenticate as unknown as RequestHandler);

router.get('/', validate(taskQuerySchema, 'query'), taskController.list);
router.post('/', validate(createTaskSchema), taskController.create);

router.get('/:id', validate(taskIdParamSchema, 'params'), taskController.getById);
router.put(
  '/:id',
  validate(taskIdParamSchema, 'params'),
  validate(updateTaskSchema),
  taskController.update
);
router.patch(
  '/:id/status',
  validate(taskIdParamSchema, 'params'),
  validate(updateTaskStatusSchema),
  taskController.updateStatus
);
router.patch(
  '/:id/assign',
  validate(taskIdParamSchema, 'params'),
  validate(assignTaskSchema),
  taskController.assign
);
router.delete('/:id', validate(taskIdParamSchema, 'params'), taskController.remove);

// Task comments
router.get(
  '/:id/comments',
  validate(taskIdParamSchema, 'params'),
  commentController.listByTask
);
router.post(
  '/:id/comments',
  validate(taskIdParamSchema, 'params'),
  validate(createCommentSchema),
  commentController.create
);

export default router;
