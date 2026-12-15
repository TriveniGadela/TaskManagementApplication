import type { AppNotification } from '../types/auth';
import type { ApiResponse } from '../types/task';
import api from './api';

interface NotificationsPayload {
  notifications: AppNotification[];
  unreadCount: number;
}

export const notificationService = {
  list: async (): Promise<NotificationsPayload> => {
    const res = await api.get<ApiResponse<NotificationsPayload>>('/api/notifications');
    return res.data.data;
  },

  markAsRead: async (id: string): Promise<AppNotification> => {
    const res = await api.patch<ApiResponse<AppNotification>>(`/api/notifications/${id}/read`);
    return res.data.data;
  },

  markAllAsRead: async (): Promise<void> => {
    await api.patch('/api/notifications/read-all');
  },
};
