import { Request } from 'express';

export type UserRole = 'ADMIN' | 'MANAGER' | 'EMPLOYEE';
export type AccountStatus = 'active' | 'inactive';
export type ThemePreference = 'light' | 'dark';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export type NotificationType =
  | 'TASK_ASSIGNED'
  | 'TASK_UPDATED'
  | 'TASK_STATUS_CHANGED'
  | 'TASK_COMMENT'
  | 'TASK_COMPLETED'
  | 'SYSTEM';

export interface AuthenticatedUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  company: string;
  jobTitle?: string;
  status: AccountStatus;
  themePreference: ThemePreference;
}

export interface AuthRequest extends Request {
  user?: AuthenticatedUser;
}

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
