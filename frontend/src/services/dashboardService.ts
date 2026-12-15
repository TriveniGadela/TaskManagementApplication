import type { DashboardAnalytics } from '../types/auth';
import type { ApiResponse } from '../types/task';
import api from './api';

export const dashboardService = {
  getStats: async (): Promise<DashboardAnalytics> => {
    const res = await api.get<ApiResponse<DashboardAnalytics>>('/api/dashboard/stats');
    return res.data.data;
  },
};
