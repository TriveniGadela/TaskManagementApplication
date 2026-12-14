/**
 * TaskContext.tsx
 *
 * LEARNING NOTE – React Context:
 * Context solves "prop drilling" — passing data through many component layers.
 * Instead, we:
 *  1. Create a Context object with createContext().
 *  2. Wrap the whole app in <TaskProvider> once (in App.tsx).
 *  3. Any component anywhere calls useTaskContext() to read/write tasks.
 *
 * WHY this fixes the shared-state bug:
 * Before, each page called useTasks() independently, creating its own
 * isolated copy of the tasks array. Creating a task on Kanban wouldn't
 * appear on Dashboard. Now there is ONE array, ONE fetch, shared by all.
 *
 * LEARNING NOTE – useContext:
 * useContext(TaskContext) reads the nearest <TaskProvider>'s value.
 * When the provider's state changes, every consumer re-renders automatically.
 */

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { mockTaskService as service } from '../services/mockTaskService';
import type { Task, TaskFormData } from '../types/task';

// ─── Shape of what the context exposes ────────────────────────────────────────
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

// ─── Provider ─────────────────────────────────────────────────────────────────
export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks]     = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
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

  // Fetch once when the app mounts — not on every page navigation.
  useEffect(() => { fetchTasks(); }, [fetchTasks]);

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
    <TaskContext.Provider value={{ tasks, loading, error, fetchTasks, createTask, updateTask, updateTaskStatus, deleteTask }}>
      {children}
    </TaskContext.Provider>
  );
}

// ─── Consumer hook ─────────────────────────────────────────────────────────────
// Calling useTaskContext() outside a <TaskProvider> is a programming mistake,
// so we throw a clear error instead of returning undefined silently.
export function useTaskContext(): TaskContextValue {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error('useTaskContext must be used inside <TaskProvider>');
  return ctx;
}
