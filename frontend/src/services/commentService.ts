import type { TaskComment } from '../types/auth';
import type { ApiResponse } from '../types/task';
import api from './api';

export const commentService = {
  listByTask: async (taskId: string): Promise<TaskComment[]> => {
    const res = await api.get<ApiResponse<TaskComment[]>>(`/api/tasks/${taskId}/comments`);
    return res.data.data;
  },

  create: async (taskId: string, content: string): Promise<TaskComment> => {
    const res = await api.post<ApiResponse<TaskComment>>(`/api/tasks/${taskId}/comments`, {
      content,
    });
    return res.data.data;
  },

  remove: async (commentId: string): Promise<void> => {
    await api.delete(`/api/comments/${commentId}`);
  },
};
