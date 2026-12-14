/**
 * MyTasks.tsx
 *
 * LEARNING NOTE – Controlled inputs for search/filter:
 * Each filter (search text, status, priority, sort) is a piece of state.
 * When any filter changes, `filteredTasks` is recalculated via useMemo.
 * This is "derived state" – we never store the filtered list separately.
 *
 * LEARNING NOTE – Lifting state:
 * The modal open/close state and the "task being edited" live here in the
 * page component, not inside the form. The form is a "dumb" component that
 * just receives data and calls callbacks.
 */

import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import Badge from '../components/common/Badge';
import { ConfirmDialog, EmptyState, ErrorBanner, LoadingSpinner } from '../components/common/Feedback';
import Modal from '../components/common/Modal';
import TaskForm from '../components/tasks/TaskForm';
import { useTasks } from '../hooks/useTasks';
import type { Priority, Status, Task, TaskFormData } from '../types/task';
import {
  PRIORITY_COLORS,
  PRIORITY_LABELS,
  STATUS_COLORS,
  STATUS_LABELS,
  formatDate,
  isOverdue,
} from '../utils';

type SortKey = 'dueDate' | 'priority' | 'createdAt' | 'title';

const PRIORITY_ORDER: Record<Priority, number> = { urgent: 4, high: 3, medium: 2, low: 1 };

export default function MyTasks() {
  const { tasks, loading, error, createTask, updateTask, deleteTask } = useTasks();

  const [search,   setSearch]   = useState('');
  const [status,   setStatus]   = useState<Status | 'all'>('all');
  const [priority, setPriority] = useState<Priority | 'all'>('all');
  const [sortBy,   setSortBy]   = useState<SortKey>('dueDate');

  const [modalOpen,    setModalOpen]    = useState(false);
  const [editingTask,  setEditingTask]  = useState<Task | undefined>();
  const [deletingId,   setDeletingId]   = useState<string | null>(null);

  // ── Derived filtered + sorted list ──────────────────────────────────────────
  const filteredTasks = useMemo(() => {
    const q = search.toLowerCase();
    let list = [...tasks];

    if (search) list = list.filter((t) =>
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.assignee.toLowerCase().includes(q)
    );
    if (status !== 'all')   list = list.filter((t) => t.status === status);
    if (priority !== 'all') list = list.filter((t) => t.priority === priority);

    list.sort((a, b) => {
      if (sortBy === 'priority') return PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority];
      if (sortBy === 'title')    return a.title.localeCompare(b.title);
      return new Date(a[sortBy]).getTime() - new Date(b[sortBy]).getTime();
    });

    return list;
  }, [tasks, search, status, priority, sortBy]);

  // ── Handlers ────────────────────────────────────────────────────────────────
  const openCreate = () => { setEditingTask(undefined); setModalOpen(true); };
  const openEdit   = (task: Task) => { setEditingTask(task); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditingTask(undefined); };

  const handleSubmit = async (data: TaskFormData) => {
    try {
      if (editingTask) {
        await updateTask(editingTask.id, data);
        toast.success('Task updated');
      } else {
        await createTask(data);
        toast.success('Task created');
      }
      closeModal();
    } catch {
      toast.error('Something went wrong');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      await deleteTask(deletingId);
      toast.success('Task deleted');
    } catch {
      toast.error('Failed to delete task');
    } finally {
      setDeletingId(null);
    }
  };

  const selectCls = 'px-3 py-2 rounded-lg border border-slate-200 text-sm bg-white text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500/30';

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-6 space-y-5 max-w-7xl mx-auto">
      {/* Error banner */}
      {error && <ErrorBanner message={error} />}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Tasks</h1>
          <p className="text-sm text-slate-500 mt-0.5">{tasks.length} tasks total</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> New Task
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, description, assignee…"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30"
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value as Status | 'all')} className={selectCls}>
          <option value="all">All Statuses</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select value={priority} onChange={(e) => setPriority(e.target.value as Priority | 'all')} className={selectCls}>
          <option value="all">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortKey)} className={selectCls}>
          <option value="dueDate">Sort: Due Date</option>
          <option value="priority">Sort: Priority</option>
          <option value="createdAt">Sort: Created</option>
          <option value="title">Sort: Title</option>
        </select>
      </div>

      {/* Task list */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          title="No tasks found"
          description="Try adjusting your filters or create a new task."
          action={
            <button onClick={openCreate} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
              Create Task
            </button>
          }
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {/* Table header */}
          <div className="hidden md:grid grid-cols-[1fr_120px_110px_120px_100px_80px] gap-4 px-5 py-3 bg-slate-50 border-b border-slate-100 text-xs font-semibold text-slate-500 uppercase tracking-wide">
            <span>Task</span>
            <span>Status</span>
            <span>Priority</span>
            <span>Due Date</span>
            <span>Assignee</span>
            <span></span>
          </div>

          <ul className="divide-y divide-slate-50">
            {filteredTasks.map((task) => {
              const overdue = isOverdue(task);
              return (
                <li
                  key={task.id}
                  className="grid grid-cols-1 md:grid-cols-[1fr_120px_110px_120px_100px_80px] gap-2 md:gap-4 px-5 py-4 items-center hover:bg-slate-50/50 transition-colors"
                >
                  <div className="min-w-0">
                    <p className={`text-sm font-medium truncate ${overdue ? 'text-red-600' : 'text-slate-800'}`}>
                      {task.title}
                      {overdue && <span className="ml-2 text-xs text-red-400">(overdue)</span>}
                    </p>
                    {task.description && (
                      <p className="text-xs text-slate-400 truncate mt-0.5">{task.description}</p>
                    )}
                  </div>
                  <Badge label={STATUS_LABELS[task.status]}    className={STATUS_COLORS[task.status]} />
                  <Badge label={PRIORITY_LABELS[task.priority]} className={PRIORITY_COLORS[task.priority]} />
                  <span className={`text-sm ${overdue ? 'text-red-500' : 'text-slate-500'}`}>
                    {formatDate(task.dueDate)}
                  </span>
                  <span className="text-sm text-slate-500 truncate">{task.assignee || '—'}</span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEdit(task)}
                      className="p-1.5 rounded-lg hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 transition-colors"
                      aria-label="Edit task"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeletingId(task.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors"
                      aria-label="Delete task"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Task form modal */}
      {modalOpen && (
        <Modal title={editingTask ? 'Edit Task' : 'New Task'} onClose={closeModal}>
          <TaskForm initial={editingTask} onSubmit={handleSubmit} onCancel={closeModal} />
        </Modal>
      )}

      {/* Delete confirmation */}
      {deletingId && (
        <ConfirmDialog
          message="Are you sure you want to delete this task? This cannot be undone."
          onConfirm={handleDeleteConfirm}
          onCancel={() => setDeletingId(null)}
        />
      )}
    </div>
  );
}
