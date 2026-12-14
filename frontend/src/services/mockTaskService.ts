/**
 * mockTaskService.ts
 *
 * WHY THIS EXISTS:
 * The backend isn't ready yet. Instead of blocking frontend progress, we
 * simulate the same async API contract (Promises, same data shapes) so that
 * when the real backend is ready, we only need to swap ONE import in useTasks.ts.
 *
 * LEARNING NOTE – Mock vs Real service:
 * Both services export the same function signatures. The rest of the app never
 * knows which one is active. This is the "Dependency Inversion" principle.
 */

import type { Task, TaskFormData } from '../types/task';

// ─── Seed Data ─────────────────────────────────────────────────────────────────
const today = new Date();
const d = (offsetDays: number) => {
  const dt = new Date(today);
  dt.setDate(dt.getDate() + offsetDays);
  return dt.toISOString().split('T')[0];
};

let tasks: Task[] = [
  {
    id: '1',
    title: 'Design system setup',
    description: 'Configure Tailwind tokens, typography scale and colour palette.',
    priority: 'high',
    status: 'completed',
    assignee: 'Anil K.',
    startDate: d(-10),
    dueDate: d(-3),
    createdAt: new Date(today.getTime() - 10 * 86400000).toISOString(),
  },
  {
    id: '2',
    title: 'Build authentication flow',
    description: 'Login, register and JWT refresh token handling.',
    priority: 'urgent',
    status: 'in_progress',
    assignee: 'Anil K.',
    startDate: d(-5),
    dueDate: d(2),
    createdAt: new Date(today.getTime() - 5 * 86400000).toISOString(),
  },
  {
    id: '3',
    title: 'Dashboard analytics',
    description: 'Implement Recharts bar and pie charts for task statistics.',
    priority: 'medium',
    status: 'in_progress',
    assignee: 'Anil K.',
    startDate: d(-2),
    dueDate: d(5),
    createdAt: new Date(today.getTime() - 2 * 86400000).toISOString(),
  },
  {
    id: '4',
    title: 'API integration layer',
    description: 'Set up Axios instance, interceptors and error handling.',
    priority: 'high',
    status: 'todo',
    assignee: 'Anil K.',
    startDate: d(0),
    dueDate: d(7),
    createdAt: today.toISOString(),
  },
  {
    id: '5',
    title: 'Kanban drag-and-drop',
    description: 'Allow cards to be dragged between status columns.',
    priority: 'medium',
    status: 'todo',
    assignee: 'Anil K.',
    startDate: d(3),
    dueDate: d(10),
    createdAt: today.toISOString(),
  },
  {
    id: '6',
    title: 'Write unit tests',
    description: 'Cover task service and form validation logic.',
    priority: 'low',
    status: 'todo',
    assignee: 'Anil K.',
    startDate: d(5),
    dueDate: d(14),
    createdAt: today.toISOString(),
  },
  {
    id: '7',
    title: 'Mobile responsive audit',
    description: 'Test all pages on 375 px viewport and fix layout issues.',
    priority: 'medium',
    status: 'completed',
    assignee: 'Anil K.',
    startDate: d(-8),
    dueDate: d(-1),
    createdAt: new Date(today.getTime() - 8 * 86400000).toISOString(),
  },
  {
    id: '8',
    title: 'Overdue example task',
    description: 'This task is past its due date to demonstrate overdue logic.',
    priority: 'urgent',
    status: 'todo',
    assignee: 'Anil K.',
    startDate: d(-14),
    dueDate: d(-5),
    createdAt: new Date(today.getTime() - 14 * 86400000).toISOString(),
  },
];

// Simulate network latency so loading states are visible during development.
const delay = (ms = 300) => new Promise<void>((res) => setTimeout(res, ms));

let nextId = tasks.length + 1;

// ─── CRUD Operations ───────────────────────────────────────────────────────────

export const mockTaskService = {
  getAll: async (): Promise<Task[]> => {
    await delay();
    return [...tasks];
  },

  getById: async (id: string): Promise<Task> => {
    await delay();
    const task = tasks.find((t) => t.id === id);
    if (!task) throw new Error(`Task ${id} not found`);
    return { ...task };
  },

  create: async (data: TaskFormData): Promise<Task> => {
    await delay();
    const newTask: Task = {
      ...data,
      id: String(nextId++),
      createdAt: new Date().toISOString(),
    };
    tasks = [newTask, ...tasks];
    return { ...newTask };
  },

  update: async (id: string, data: TaskFormData): Promise<Task> => {
    await delay();
    tasks = tasks.map((t) => (t.id === id ? { ...t, ...data } : t));
    const updated = tasks.find((t) => t.id === id);
    if (!updated) throw new Error(`Task ${id} not found`);
    return { ...updated };
  },

  updateStatus: async (id: string, status: Task['status']): Promise<Task> => {
    await delay(150);
    tasks = tasks.map((t) => (t.id === id ? { ...t, status } : t));
    const updated = tasks.find((t) => t.id === id);
    if (!updated) throw new Error(`Task ${id} not found`);
    return { ...updated };
  },

  delete: async (id: string): Promise<void> => {
    await delay();
    tasks = tasks.filter((t) => t.id !== id);
  },
};
