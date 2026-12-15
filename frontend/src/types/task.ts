// ─── Core Enums ────────────────────────────────────────────────────────────────
// Using string literal union types instead of enums for better TypeScript
// compatibility and easier JSON serialisation.

export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type Status   = 'todo' | 'in_progress' | 'completed';

// ─── Task ──────────────────────────────────────────────────────────────────────
// This is the central data shape. Every component that touches a task uses this.
export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  assignee: string;
  assignedTo?: string | null;
  assignedToUser?: { id: string; fullName: string; email: string };
  createdBy?: string;
  createdByUser?: { id: string; fullName: string; email: string };
  startDate: string;   // ISO date string  e.g. "2025-06-01"
  dueDate: string;     // ISO date string
  completionDate?: string | null;
  createdAt: string;   // ISO datetime string
  updatedAt?: string;
}

// ─── Form ──────────────────────────────────────────────────────────────────────
// Omit auto-generated fields when creating / editing.
export type TaskFormData = Omit<
  Task,
  'id' | 'createdAt' | 'updatedAt' | 'completionDate' | 'assignedToUser' | 'createdBy' | 'createdByUser'
>;

// ─── API Response Wrappers ─────────────────────────────────────────────────────
// Your teammate's backend should return data in one of these shapes.
// Confirm the exact structure before switching from mock data.
export interface ApiResponse<T> {
  success?: boolean;
  data: T;
  message?: string;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiError {
  message: string;
  statusCode: number;
}

// ─── Dashboard Stats ───────────────────────────────────────────────────────────
export interface TaskStats {
  total: number;
  completed: number;
  inProgress: number;
  pending: number;
  overdue: number;
}

// ─── Chart Data ────────────────────────────────────────────────────────────────
export interface WeeklyData {
  day: string;
  completed: number;
  created: number;
}
