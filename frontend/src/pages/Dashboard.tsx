/**
 * Dashboard.tsx
 */

import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Circle,
  Clock,
  ListTodo,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import Badge from '../components/common/Badge';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../components/common/Feedback';
import DashboardCharts from '../components/dashboard/DashboardCharts';
import StatCard from '../components/dashboard/StatCard';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../hooks/useTasks';
import { dashboardService } from '../services/dashboardService';
import type { DashboardAnalytics } from '../types/auth';
import {
  PRIORITY_COLORS,
  PRIORITY_LABELS,
  STATUS_COLORS,
  STATUS_LABELS,
  buildWeeklyData,
  calcStats,
  formatDate,
  isOverdue,
} from '../utils';

export default function Dashboard() {
  const { user } = useAuth();
  const { tasks, loading, error } = useTasks();
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);

  useEffect(() => {
    dashboardService
      .getStats()
      .then(setAnalytics)
      .catch(() => {
        // Fallback to derived stats from tasks if dashboard endpoint unavailable
      });
  }, [tasks]);

  const derivedStats = useMemo(() => calcStats(tasks), [tasks]);
  const derivedWeekly = useMemo(() => buildWeeklyData(tasks), [tasks]);

  const stats = analytics?.stats ?? derivedStats;
  const weeklyData = analytics?.weeklyActivity ?? derivedWeekly;

  const recentTasks = useMemo(
    () =>
      [...tasks]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
    [tasks]
  );

  const upcomingTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.status !== 'completed' && !isOverdue(t))
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
        .slice(0, 5),
    [tasks]
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {error && <ErrorBanner message={error} />}

      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Welcome back{user?.fullName ? `, ${user.fullName}` : ''} — here's what's happening.
          </p>
        </div>
        {analytics && (
          <p className="text-xs font-medium text-slate-500 bg-white px-3 py-1.5 rounded-xl border border-slate-100 shadow-sm">
            Assigned to you: <span className="text-indigo-600 font-semibold">{analytics.stats.assignedToMe}</span> · Completion rate:{' '}
            <span className="text-emerald-600 font-semibold">{analytics.stats.completionRate}%</span>
          </p>
        )}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          label="Total Tasks"
          value={stats.total}
          icon={ListTodo}
          color="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          label="Completed"
          value={stats.completed}
          icon={CheckCircle2}
          color="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          label="In Progress"
          value={stats.inProgress}
          icon={Clock}
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          label="To Do"
          value={stats.pending}
          icon={Circle}
          color="bg-slate-100 text-slate-500"
        />
        <StatCard
          label="Overdue"
          value={stats.overdue}
          icon={AlertCircle}
          color="bg-red-50 text-red-500"
        />
      </div>

      {/* Charts */}
      <DashboardCharts weeklyData={weeklyData} tasks={tasks} />

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent tasks */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-700">Recent Tasks</h3>
          </div>
          {recentTasks.length === 0 ? (
            <EmptyState
              title="No tasks yet"
              description="Create your first task to get started."
            />
          ) : (
            <ul className="divide-y divide-slate-50">
              {recentTasks.map((task) => (
                <li
                  key={task.id}
                  className="px-5 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{task.title}</p>
                    <p className="text-xs text-slate-400">{formatDate(task.createdAt)}</p>
                  </div>
                  <Badge
                    label={STATUS_LABELS[task.status]}
                    className={STATUS_COLORS[task.status]}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Upcoming deadlines */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-700">Upcoming Deadlines</h3>
          </div>
          {upcomingTasks.length === 0 ? (
            <EmptyState title="All clear!" description="No upcoming deadlines." />
          ) : (
            <ul className="divide-y divide-slate-50">
              {upcomingTasks.map((task) => (
                <li
                  key={task.id}
                  className="px-5 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{task.title}</p>
                    <p className="text-xs text-slate-400">Due {formatDate(task.dueDate)}</p>
                  </div>
                  <Badge
                    label={PRIORITY_LABELS[task.priority]}
                    className={PRIORITY_COLORS[task.priority]}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent activity feed */}
      {analytics && analytics.recentActivities.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-600" />
            <h3 className="text-sm font-semibold text-slate-700">Recent Activity</h3>
          </div>
          <ul className="divide-y divide-slate-50">
            {analytics.recentActivities.slice(0, 6).map((item) => (
              <li
                key={item.id}
                className="px-5 py-3 flex items-center justify-between gap-3 text-sm"
              >
                <span className="text-slate-700 truncate">{item.details}</span>
                <span className="text-xs text-slate-400 shrink-0">
                  {new Date(item.createdAt).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
