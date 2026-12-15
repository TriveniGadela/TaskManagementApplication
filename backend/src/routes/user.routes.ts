import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { updateProfileSchema } from '../validators/auth.validator';
import {
  updateUserRoleSchema,
  updateUserStatusSchema,
  userIdParamSchema,
  userQuerySchema,
} from '../validators/user.validator';

const router = Router();

router.use(authenticate);

router.get('/me', userController.getMe);
router.put('/profile', validate(updateProfileSchema), userController.updateProfile);
router.get('/directory', userController.listDirectory);

router.get(
  '/',
  authorize('ADMIN', 'MANAGER'),
  validate(userQuerySchema, 'query'),
  userController.list
);
router.patch(
  '/:id/role',
  authorize('ADMIN'),
  validate(userIdParamSchema, 'params'),
  validate(updateUserRoleSchema),
  userController.updateRole
);
router.patch(
  '/:id/status',
  authorize('ADMIN'),
  validate(userIdParamSchema, 'params'),
  validate(updateUserStatusSchema),
  userController.updateStatus
);

export default router;
