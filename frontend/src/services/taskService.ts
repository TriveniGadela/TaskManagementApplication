/**
 * taskService.ts  –  Real API calls
 */

import type { ApiResponse, Priority, Status, Task, TaskFormData } from '../types/task';
import api from './api';

export interface TaskQueryParams {
  status?: Status | 'all';
  priority?: Priority | 'all';
  search?: string;
  scope?: 'all' | 'assigned' | 'created' | 'completed' | 'overdue';
  sortBy?: 'dueDate' | 'priority' | 'createdAt' | 'title';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export const taskService = {
  getAll: async (params?: TaskQueryParams): Promise<Task[]> => {
    const res = await api.get<ApiResponse<Task[]>>('/api/tasks', {
      params: { limit: 200, ...params },
    });
    return res.data.data;
  },

  getPaginated: async (params?: TaskQueryParams): Promise<ApiResponse<Task[]>> => {
    const res = await api.get<ApiResponse<Task[]>>('/api/tasks', { params });
    return res.data;
  },

  getById: async (id: string): Promise<Task> => {
    const res = await api.get<ApiResponse<Task>>(`/api/tasks/${id}`);
    return res.data.data;
  },

  create: async (data: TaskFormData): Promise<Task> => {
    const res = await api.post<ApiResponse<Task>>('/api/tasks', data);
    return res.data.data;
  },

  update: async (id: string, data: TaskFormData): Promise<Task> => {
    const res = await api.put<ApiResponse<Task>>(`/api/tasks/${id}`, data);
    return res.data.data;
  },

  updateStatus: async (id: string, status: Task['status']): Promise<Task> => {
    const res = await api.patch<ApiResponse<Task>>(`/api/tasks/${id}/status`, { status });
    return res.data.data;
  },

  assign: async (
    id: string,
    payload: { assignedTo?: string | null; assignee?: string }
  ): Promise<Task> => {
    const res = await api.patch<ApiResponse<Task>>(`/api/tasks/${id}/assign`, payload);
    return res.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/tasks/${id}`);
  },
};
