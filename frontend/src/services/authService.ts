/**
 * authService.ts
 * Frontend service for all authentication API calls.
 * Uses the shared Axios instance (api.ts) which automatically attaches JWT token to requests.
 */

import type {
  AuthResponse,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
  UpdateProfilePayload,
  UserProfile,
} from '../types/auth';
import type { ApiResponse } from '../types/task';
import api from './api';

export const authService = {
  // Register a new user — returns user profile + JWT token
  register: async (payload: RegisterPayload): Promise<AuthResponse> => {
    const res = await api.post<ApiResponse<AuthResponse>>('/api/auth/register', payload);
    return res.data.data;
  },

  // Login with email and password — returns user profile + JWT token
  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const res = await api.post<ApiResponse<AuthResponse>>('/api/auth/login', payload);
    return res.data.data;
  },

  // Logout — notifies backend (JWT is stateless; token cleared on frontend)
  logout: async (): Promise<void> => {
    await api.post('/api/auth/logout');
  },

  // Get current authenticated user profile from backend
  getMe: async (): Promise<UserProfile> => {
    const res = await api.get<ApiResponse<UserProfile>>('/api/users/me');
    return res.data.data;
  },

  // Update current user profile fields
  updateProfile: async (payload: UpdateProfilePayload): Promise<UserProfile> => {
    const res = await api.put<ApiResponse<UserProfile>>('/api/users/profile', payload);
    return res.data.data;
  },

  // Change current user password (requires current password for verification)
  changePassword: async (payload: ChangePasswordPayload): Promise<void> => {
    await api.put('/api/auth/change-password', payload);
  },

  // Forgot password — sends reset email to provided address
  forgotPassword: async (email: string): Promise<void> => {
    await api.post('/api/auth/forgot-password', { email });
  },

  // Reset password — submits new password with token from email link
  resetPassword: async (token: string, newPassword: string): Promise<void> => {
    await api.post('/api/auth/reset-password', { token, newPassword });
  },
};
