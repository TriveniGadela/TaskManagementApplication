import { Response } from 'express';
import { authService } from '../services/auth.service';
import { ListUsersQuery, userService } from '../services/user.service';
import { AuthRequest } from '../types';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const userController = {
  getMe: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const user = await authService.getProfile(req.user!.id);
    return sendSuccess(res, user, 200);
  }),

  updateProfile: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const updated = await authService.updateProfile(req.user!.id, req.body);
    return sendSuccess(res, updated, 200, 'Profile updated successfully');
  }),

  listDirectory: asyncHandler<AuthRequest>(async (_req, res: Response) => {
    const users = await userService.listAssignableDirectory();
    return sendSuccess(res, users, 200);
  }),

  list: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const query = req.query as unknown as ListUsersQuery;
    const { users, meta } = await userService.list(query);
    return sendSuccess(res, users, 200, undefined, meta);
  }),

  updateRole: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const updated = await userService.updateRole(req.params.id, req.body.role, req.user!);
    return sendSuccess(res, updated, 200, 'User role updated');
  }),

  updateStatus: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const updated = await userService.updateStatus(
      req.params.id,
      req.body.status,
      req.user!
    );
    return sendSuccess(res, updated, 200, 'User status updated');
  }),
};
