/**
 * auth.controller.ts
 * Express route handlers for all authentication endpoints.
 * Each handler calls the corresponding authService method and returns a JSON response.
 */

import { Response } from 'express';
import { authService } from '../services/auth.service';
import { AuthRequest } from '../types';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const authController = {
  // POST /api/auth/register — Create a new user account
  register: asyncHandler(async (req, res: Response) => {
    const result = await authService.register(req.body);
    return sendSuccess(res, result, 201, 'Registration successful');
  }),

  // POST /api/auth/login — Authenticate user and return JWT token
  login: asyncHandler(async (req, res: Response) => {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    return sendSuccess(res, result, 200, 'Login successful');
  }),

  // POST /api/auth/logout — Acknowledge logout (JWT is stateless; client clears token)
  logout: asyncHandler<AuthRequest>(async (_req, res: Response) => {
    return sendSuccess(res, { loggedOut: true }, 200, 'Logged out successfully');
  }),

  // GET /api/auth/me — Get current authenticated user profile
  getMe: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const user = await authService.getProfile(req.user!.id);
    return sendSuccess(res, user, 200);
  }),

  // PUT /api/auth/profile — Update current user profile fields
  updateProfile: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const updated = await authService.updateProfile(req.user!.id, req.body);
    return sendSuccess(res, updated, 200, 'Profile updated successfully');
  }),

  // PUT /api/auth/change-password — Change current user password
  changePassword: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const { currentPassword, newPassword } = req.body;
    await authService.changePassword(req.user!.id, currentPassword, newPassword);
    return sendSuccess(res, null, 200, 'Password changed successfully');
  }),

  // POST /api/auth/forgot-password — Send password reset email
  // Always returns success to prevent email enumeration
  forgotPassword: asyncHandler(async (req, res: Response) => {
    await authService.forgotPassword(req.body.email);
    return sendSuccess(res, null, 200, 'If that email exists, a reset link has been sent');
  }),

  // POST /api/auth/reset-password — Reset password using token from email
  resetPassword: asyncHandler(async (req, res: Response) => {
    const { token, newPassword } = req.body;
    await authService.resetPassword(token, newPassword);
    return sendSuccess(res, null, 200, 'Password reset successfully');
  }),

  // GET /api/auth/google/callback — Handle Google OAuth callback
  // Redirects to frontend with JWT token as query param
  googleCallback: asyncHandler(async (req, res: Response) => {
    const result = req.user as { user: object; token: string };
    const { env } = await import('../config/env');
    res.redirect(`${env.FRONTEND_URL}/auth/google/success?token=${result.token}`);
  }),
};
