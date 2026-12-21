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

  forgotPassword: asyncHandler(async (req, res: Response) => {
    await authService.forgotPassword(req.body.email);
    return sendSuccess(res, null, 200, 'If that email exists, a reset link has been sent');
  }),

  resetPassword: asyncHandler(async (req, res: Response) => {
    const { token, newPassword } = req.body;
    await authService.resetPassword(token, newPassword);
    return sendSuccess(res, null, 200, 'Password reset successfully');
  }),

  googleCallback: asyncHandler(async (req, res: Response) => {
    const result = req.user as { user: object; token: string };
    const { env } = await import('../config/env');
    res.redirect(`${env.FRONTEND_URL}/auth/google/success?token=${result.token}`);
  }),
};
