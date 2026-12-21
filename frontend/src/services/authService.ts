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
  register: async (payload: RegisterPayload): Promise<AuthResponse> => {
    const res = await api.post<ApiResponse<AuthResponse>>('/api/auth/register', payload);
    return res.data.data;
  },

  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const res = await api.post<ApiResponse<AuthResponse>>('/api/auth/login', payload);
    return res.data.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/api/auth/logout');
  },

  getMe: async (): Promise<UserProfile> => {
    const res = await api.get<ApiResponse<UserProfile>>('/api/users/me');
    return res.data.data;
  },

  updateProfile: async (payload: UpdateProfilePayload): Promise<UserProfile> => {
    const res = await api.put<ApiResponse<UserProfile>>('/api/users/profile', payload);
    return res.data.data;
  },

  changePassword: async (payload: ChangePasswordPayload): Promise<void> => {
    await api.put('/api/auth/change-password', payload);
  },

  forgotPassword: async (email: string): Promise<void> => {
    await api.post('/api/auth/forgot-password', { email });
  },

  resetPassword: async (token: string, newPassword: string): Promise<void> => {
    await api.post('/api/auth/reset-password', { token, newPassword });
  },
};
