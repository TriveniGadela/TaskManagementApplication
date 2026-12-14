/**
 * utils/index.ts  –  Pure helper functions
 *
 * LEARNING NOTE – Pure functions:
 * These functions take inputs and return outputs with NO side effects.
 * They are easy to test and reuse across components.
 */

import type { Priority, Status, Task, TaskStats, WeeklyData } from '../types/task';

// ─── Date helpers ──────────────────────────────────────────────────────────────

export function formatDate(iso: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

export function isOverdue(task: Task): boolean {
  if (task.status === 'completed') return false;
  return new Date(task.dueDate) < new Date(new Date().toDateString());
}

export function isDueToday(task: Task): boolean {
  const today = new Date().toDateString();
  return new Date(task.dueDate).toDateString() === today;
}

// ─── Stats ─────────────────────────────────────────────────────────────────────

export function calcStats(tasks: Task[]): TaskStats {
  return {
    total:      tasks.length,
    completed:  tasks.filter((t) => t.status === 'completed').length,
    inProgress: tasks.filter((t) => t.status === 'in_progress').length,
    pending:    tasks.filter((t) => t.status === 'todo').length,
    overdue:    tasks.filter(isOverdue).length,
  };
}

// ─── Weekly chart data ─────────────────────────────────────────────────────────
// Builds the last 7 days of created vs completed counts.

export function buildWeeklyData(tasks: Task[]): WeeklyData[] {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const dayLabel = days[d.getDay()];
    return {
      day: dayLabel,
      created:   tasks.filter((t) => t.createdAt.startsWith(dateStr)).length,
      completed: tasks.filter(
        (t) => t.status === 'completed' && t.dueDate === dateStr
      ).length,
    };
  });
}

// ─── Label maps ────────────────────────────────────────────────────────────────

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent',
};

export const STATUS_LABELS: Record<Status, string> = {
  todo: 'To Do', in_progress: 'In Progress', completed: 'Completed',
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  low:    'bg-slate-100 text-slate-600',
  medium: 'bg-blue-100 text-blue-700',
  high:   'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700',
};

export const STATUS_COLORS: Record<Status, string> = {
  todo:        'bg-slate-100 text-slate-600',
  in_progress: 'bg-indigo-100 text-indigo-700',
  completed:   'bg-emerald-100 text-emerald-700',
};
