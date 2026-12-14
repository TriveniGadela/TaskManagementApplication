/**
 * taskService.ts  –  Real API calls
 *
 * LEARNING NOTE:
 * This file has the EXACT same function signatures as mockTaskService.ts.
 * When your teammate's backend is ready, change the import in useTasks.ts
 * from mockTaskService to taskService. Nothing else changes.
 *
 * ⚠️  IMPORTANT: Confirm the exact endpoint paths and response shapes with
 * your backend teammate before switching. The paths below are proposals.
 */

import type { Task, TaskFormData } from '../types/task';
import api from './api';

export const taskService = {
  getAll: async (): Promise<Task[]> => {
    const res = await api.get<Task[]>('/api/tasks');
    return res.data;
  },

  getById: async (id: string): Promise<Task> => {
    const res = await api.get<Task>(`/api/tasks/${id}`);
    return res.data;
  },

  create: async (data: TaskFormData): Promise<Task> => {
    const res = await api.post<Task>('/api/tasks', data);
    return res.data;
  },

  update: async (id: string, data: TaskFormData): Promise<Task> => {
    const res = await api.put<Task>(`/api/tasks/${id}`, data);
    return res.data;
  },

  updateStatus: async (id: string, status: Task['status']): Promise<Task> => {
    const res = await api.patch<Task>(`/api/tasks/${id}/status`, { status });
    return res.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/tasks/${id}`);
  },
};
