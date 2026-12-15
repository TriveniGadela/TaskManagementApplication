import { Response } from 'express';
import { authService } from '../services/auth.service';
import { AuthRequest } from '../types';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const authController = {
  register: asyncHandler(async (req, res: Response) => {
    const result = await authService.register(req.body);
    return sendSuccess(res, result, 201, 'Registration successful');
  }),

  login: asyncHandler(async (req, res: Response) => {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    return sendSuccess(res, result, 200, 'Login successful');
  }),

  logout: asyncHandler<AuthRequest>(async (_req, res: Response) => {
    // JWT is stateless; client clears token on logout.
    return sendSuccess(res, { loggedOut: true }, 200, 'Logged out successfully');
  }),

  getMe: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const user = await authService.getProfile(req.user!.id);
    return sendSuccess(res, user, 200);
  }),

  updateProfile: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const updated = await authService.updateProfile(req.user!.id, req.body);
    return sendSuccess(res, updated, 200, 'Profile updated successfully');
  }),

  changePassword: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const { currentPassword, newPassword } = req.body;
    await authService.changePassword(req.user!.id, currentPassword, newPassword);
    return sendSuccess(res, null, 200, 'Password changed successfully');
  }),
};
