import { Router, RequestHandler } from 'express';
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

const auth = authenticate as unknown as RequestHandler;
const admin = authorize('ADMIN') as unknown as RequestHandler;
const adminOrManager = authorize('ADMIN', 'MANAGER') as unknown as RequestHandler;

router.use(auth);

router.get('/me', userController.getMe);
router.put('/profile', validate(updateProfileSchema), userController.updateProfile);
router.get('/directory', userController.listDirectory);

router.get(
  '/',
  adminOrManager,
  validate(userQuerySchema, 'query'),
  userController.list
);
router.patch(
  '/:id/role',
  admin,
  validate(userIdParamSchema, 'params'),
  validate(updateUserRoleSchema),
  userController.updateRole
);
router.patch(
  '/:id/status',
  admin,
  validate(userIdParamSchema, 'params'),
  validate(updateUserStatusSchema),
  userController.updateStatus
);

export default router;
