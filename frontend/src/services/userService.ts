import type { AccountStatus, TeamMember, UserProfile, UserRole } from '../types/auth';
import type { ApiResponse } from '../types/task';
import api from './api';

export const userService = {
  getDirectory: async (): Promise<TeamMember[]> => {
    const res = await api.get<ApiResponse<TeamMember[]>>('/api/users/directory');
    return res.data.data;
  },

  listUsers: async (): Promise<UserProfile[]> => {
    const res = await api.get<ApiResponse<UserProfile[]>>('/api/users', {
      params: { limit: 100 },
    });
    return res.data.data;
  },

  updateRole: async (userId: string, role: UserRole): Promise<UserProfile> => {
    const res = await api.patch<ApiResponse<UserProfile>>(`/api/users/${userId}/role`, {
      role,
    });
    return res.data.data;
  },

  updateStatus: async (userId: string, status: AccountStatus): Promise<UserProfile> => {
    const res = await api.patch<ApiResponse<UserProfile>>(`/api/users/${userId}/status`, {
      status,
    });
    return res.data.data;
  },
};
