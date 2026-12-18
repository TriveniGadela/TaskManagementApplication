/**
 * Dashboard.tsx
 *
 * LEARNING NOTE – Container vs Presentational components:
 * This file is the "container" — it fetches data and passes it as props.
 * DashboardView is the "presentational" component — it only renders UI.
 * This separation makes DashboardView easy to test and reuse.
 */

import { useMemo, useState } from 'react';
import DashboardView from '../components/dashboard/DashboardCharts';
import { EmptyState, ErrorBanner, LoadingSpinner } from '../components/common/Feedback';
import Modal from '../components/common/Modal';
import TaskForm from '../components/tasks/TaskForm';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../hooks/useTasks';
import type { TaskFormData } from '../types/task';
import { buildWeeklyData, isOverdue } from '../utils';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user } = useAuth();
  const { tasks, loading, error, createTask } = useTasks();
  const [showForm, setShowForm] = useState(false);

  const stats = useMemo(() => ({
    total:      tasks.length,
    completed:  tasks.filter((t) => t.status === 'completed').length,
    inProgress: tasks.filter((t) => t.status === 'in_progress').length,
    todo:       tasks.filter((t) => t.status === 'todo').length,
    overdue:    tasks.filter(isOverdue).length,
  }), [tasks]);

  const weeklyActivity = useMemo(() => buildWeeklyData(tasks), [tasks]);

  const recentTasks = useMemo(() =>
    [...tasks]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
      .map((t) => ({
        id:       t.id,
        title:    t.title,
        status:   t.status,
        priority: t.priority,
        dueDate:  t.dueDate,
      })),
    [tasks]
  );

  const handleCreate = async (data: TaskFormData) => {
    try {
      await createTask(data);
      toast.success('Task created');
      setShowForm(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create task');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {error && <ErrorBanner message={error} />}

      <DashboardView
        userName={user?.fullName ?? 'there'}
        companyName={user?.company ?? 'Shnoor LLC'}
        stats={stats}
        weekly={weeklyActivity}
        recentTasks={recentTasks}
        onNewTask={() => setShowForm(true)}
      />

      {tasks.length === 0 && !loading && (
        <div className="mt-6">
          <EmptyState
            title="No tasks yet"
            description="Create your first task to get started."
          />
        </div>
      )}

      {showForm && (
        <Modal title="New Task" onClose={() => setShowForm(false)}>
          <TaskForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
        </Modal>
      )}
    </div>
  );
}
