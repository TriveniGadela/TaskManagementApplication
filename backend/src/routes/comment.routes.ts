import { Router } from 'express';
import { commentController } from '../controllers/comment.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { commentIdParamSchema } from '../validators/comment.validator';

const router = Router();

router.use(authenticate);
router.delete('/:id', validate(commentIdParamSchema, 'params'), commentController.remove);

export default router;
