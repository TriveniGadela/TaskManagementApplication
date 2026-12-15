/**
 * TaskContext.tsx
 *
 * Shared task state backed by the real REST API (taskService).
 * Automatically loads tasks when the user is authenticated and resets on logout.
 */

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { taskService as service } from '../services/taskService';
import type { Task, TaskFormData } from '../types/task';
import { useAuth } from './AuthContext';

interface TaskContextValue {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  fetchTasks: () => Promise<void>;
  createTask: (data: TaskFormData) => Promise<Task>;
  updateTask: (id: string, data: TaskFormData) => Promise<Task>;
  updateTaskStatus: (id: string, status: Task['status']) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
}

const TaskContext = createContext<TaskContextValue | null>(null);

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [tasks, setTasks]     = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    if (!localStorage.getItem('token')) {
      setTasks([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await service.getAll();
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      void fetchTasks();
    } else {
      setTasks([]);
      setError(null);
      setLoading(false);
    }
  }, [isAuthenticated, fetchTasks]);

  const createTask = useCallback(async (data: TaskFormData): Promise<Task> => {
    const newTask = await service.create(data);
    setTasks((prev) => [newTask, ...prev]);
    return newTask;
  }, []);

  const updateTask = useCallback(async (id: string, data: TaskFormData): Promise<Task> => {
    const updated = await service.update(id, data);
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    return updated;
  }, []);

  const updateTaskStatus = useCallback(async (id: string, status: Task['status']): Promise<void> => {
    const updated = await service.updateStatus(id, status);
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }, []);

  const deleteTask = useCallback(async (id: string): Promise<void> => {
    await service.delete(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        loading,
        error,
        fetchTasks,
        createTask,
        updateTask,
        updateTaskStatus,
        deleteTask,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskContext(): TaskContextValue {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTaskContext must be used inside <TaskProvider>');
  return ctx;
}
