export type UserRole = 'ADMIN' | 'MANAGER' | 'EMPLOYEE';
export type AccountStatus = 'active' | 'inactive';
export type ThemePreference = 'light' | 'dark';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  company: string;
  jobTitle?: string;
  department?: string;
  status: AccountStatus;
  themePreference: ThemePreference;
  createdAt?: string;
  updatedAt?: string;
}

export interface TeamMember {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  company: string;
}

export interface AuthResponse {
  user: UserProfile;
  token: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  company?: string;
}

export interface UpdateProfilePayload {
  fullName?: string;
  email?: string;
  company?: string;
  jobTitle?: string;
  department?: string;
  themePreference?: ThemePreference;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface TaskComment {
  id: string;
  task: string;
  user: string;
  content: string;
  createdAt: string;
  author?: {
    id: string;
    fullName: string;
    email: string;
    role: UserRole;
  };
}

export interface AppNotification {
  id: string;
  user: string;
  message: string;
  type:
    | 'TASK_ASSIGNED'
    | 'TASK_UPDATED'
    | 'TASK_STATUS_CHANGED'
    | 'TASK_COMMENT'
    | 'TASK_COMPLETED'
    | 'SYSTEM';
  relatedTask: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface ActivityItem {
  id: string;
  action: string;
  details: string;
  createdAt: string;
  actor?: {
    id: string;
    fullName: string;
    email: string;
  };
}

export interface DashboardAnalytics {
  stats: {
    total: number;
    pending: number;
    inProgress: number;
    completed: number;
    overdue: number;
    assignedToMe: number;
    completionRate: number;
  };
  statusDistribution: {
    todo: number;
    in_progress: number;
    completed: number;
  };
  priorityDistribution: {
    low: number;
    medium: number;
    high: number;
    urgent: number;
  };
  weeklyActivity: Array<{
    day: string;
    date: string;
    created: number;
    completed: number;
  }>;
  recentActivities: ActivityItem[];
}
