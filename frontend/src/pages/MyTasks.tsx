/**
 * MyTasks.tsx
 */

import { MessageSquare, Pencil, Plus, Search, Send, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import Badge from '../components/common/Badge';
import {
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
} from '../components/common/Feedback';
import Modal from '../components/common/Modal';
import TaskForm from '../components/tasks/TaskForm';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../hooks/useTasks';
import { commentService } from '../services/commentService';
import type { TaskComment } from '../types/auth';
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
type ScopeKey = 'all' | 'assigned' | 'created' | 'overdue';

const PRIORITY_ORDER: Record<Priority, number> = { urgent: 4, high: 3, medium: 2, low: 1 };

export default function MyTasks() {
  const { user } = useAuth();
  const { tasks, loading, error, createTask, updateTask, deleteTask } = useTasks();

  const [search, setSearch]     = useState('');
  const [status, setStatus]     = useState<Status | 'all'>('all');
  const [priority, setPriority] = useState<Priority | 'all'>('all');
  const [scope, setScope]       = useState<ScopeKey>('all');
  const [sortBy, setSortBy]     = useState<SortKey>('dueDate');

  const [modalOpen,   setModalOpen]   = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [deletingId,  setDeletingId]  = useState<string | null>(null);

  const [detailTask,       setDetailTask]       = useState<Task | null>(null);
  const [comments,         setComments]         = useState<TaskComment[]>([]);
  const [loadingComments,  setLoadingComments]  = useState(false);
  const [commentText,      setCommentText]      = useState('');
  const [postingComment,   setPostingComment]   = useState(false);

  useEffect(() => {
    if (!detailTask) { setComments([]); return; }
    setLoadingComments(true);
    commentService
      .listByTask(detailTask.id)
      .then(setComments)
      .catch((err) => toast.error(err instanceof Error ? err.message : 'Failed to load comments'))
      .finally(() => setLoadingComments(false));
  }, [detailTask]);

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
    if (scope === 'assigned' && user) {
      list = list.filter((t) =>
        t.assignedTo === user.id ||
        t.assignee.trim().toLowerCase() === user.fullName.trim().toLowerCase()
      );
    } else if (scope === 'created' && user) {
      list = list.filter((t) => t.createdBy === user.id);
    } else if (scope === 'overdue') {
      list = list.filter(isOverdue);
    }
    list.sort((a, b) => {
      if (sortBy === 'priority') return PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority];
      if (sortBy === 'title')    return a.title.localeCompare(b.title);
      return new Date(a[sortBy]).getTime() - new Date(b[sortBy]).getTime();
    });
    return list;
  }, [tasks, search, status, priority, scope, sortBy, user]);

  const openCreate = () => { setEditingTask(undefined); setModalOpen(true); };
  const openEdit   = (task: Task) => { setEditingTask(task); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditingTask(undefined); };

  const handleSubmit = async (data: TaskFormData) => {
    try {
      if (editingTask) { await updateTask(editingTask.id, data); toast.success('Task updated'); }
      else             { await createTask(data);                  toast.success('Task created'); }
      closeModal();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;
    try {
      await deleteTask(deletingId);
      toast.success('Task deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete task');
    } finally {
      setDeletingId(null);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailTask || !commentText.trim()) return;
    setPostingComment(true);
    try {
      const created = await commentService.create(detailTask.id, commentText.trim());
      setComments((prev) => [...prev, created]);
      setCommentText('');
      toast.success('Comment added');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to post comment');
    } finally {
      setPostingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await commentService.remove(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      toast.success('Comment deleted');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete comment');
    }
  };

  const selectCls = 'px-3 py-2 rounded-lg border border-line text-sm bg-white text-ink outline-none focus:ring-2 focus:ring-primary/20';

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-6 space-y-5 max-w-7xl mx-auto">
      {error && <ErrorBanner message={error} />}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">My Tasks</h1>
          <p className="text-sm text-muted mt-0.5">{tasks.length} tasks total</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-dark transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> New Task
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, description, assignee…"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-line text-sm outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <select value={scope}    onChange={(e) => setScope(e.target.value as ScopeKey)}          className={selectCls}>
          <option value="all">All Scope</option>
          <option value="assigned">Assigned to Me</option>
          <option value="created">Created by Me</option>
          <option value="overdue">Overdue Only</option>
        </select>
        <select value={status}   onChange={(e) => setStatus(e.target.value as Status | 'all')}   className={selectCls}>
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
        <select value={sortBy}   onChange={(e) => setSortBy(e.target.value as SortKey)}          className={selectCls}>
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
            <button onClick={openCreate} className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark transition-colors">
              Create Task
            </button>
          }
        />
      ) : (
        <div className="bg-white rounded-2xl border border-line shadow-sm overflow-hidden">
          <div className="hidden md:grid grid-cols-[1fr_120px_110px_120px_100px_110px] gap-4 px-5 py-3 bg-page border-b border-line text-xs font-semibold text-muted uppercase tracking-wide">
            <span>Task</span><span>Status</span><span>Priority</span>
            <span>Due Date</span><span>Assignee</span><span></span>
          </div>
          <ul className="divide-y divide-line">
            {filteredTasks.map((task) => {
              const overdue = isOverdue(task);
              return (
                <li
                  key={task.id}
                  className="grid grid-cols-1 md:grid-cols-[1fr_120px_110px_120px_100px_110px] gap-2 md:gap-4 px-5 py-4 items-center hover:bg-page/60 transition-colors"
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setDetailTask(task)}
                      className={`text-left text-sm font-medium truncate hover:underline block max-w-full ${overdue ? 'text-red-600' : 'text-ink'}`}
                    >
                      {task.title}
                      {overdue && <span className="ml-2 text-xs text-red-400">(overdue)</span>}
                    </button>
                    {task.description && (
                      <p className="text-xs text-muted truncate mt-0.5">{task.description}</p>
                    )}
                  </div>
                  <Badge label={STATUS_LABELS[task.status]}     className={STATUS_COLORS[task.status]} />
                  <Badge label={PRIORITY_LABELS[task.priority]} className={PRIORITY_COLORS[task.priority]} />
                  <span className={`text-sm ${overdue ? 'text-red-500' : 'text-muted'}`}>{formatDate(task.dueDate)}</span>
                  <span className="text-sm text-muted truncate">{task.assignee || '—'}</span>
                  <div className="flex items-center gap-1">
                    <button onClick={() => setDetailTask(task)}   className="p-1.5 rounded-lg hover:bg-page text-muted hover:text-ink transition-colors"        aria-label="Details"><MessageSquare className="w-4 h-4" /></button>
                    <button onClick={() => openEdit(task)}        className="p-1.5 rounded-lg hover:bg-primary-soft text-muted hover:text-primary transition-colors" aria-label="Edit"><Pencil className="w-4 h-4" /></button>
                    <button onClick={() => setDeletingId(task.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-muted hover:text-red-500 transition-colors"   aria-label="Delete"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {modalOpen && (
        <Modal title={editingTask ? 'Edit Task' : 'New Task'} onClose={closeModal}>
          <TaskForm initial={editingTask} onSubmit={handleSubmit} onCancel={closeModal} />
        </Modal>
      )}

      {detailTask && (
        <Modal title={detailTask.title} onClose={() => setDetailTask(null)}>
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge label={STATUS_LABELS[detailTask.status]}     className={STATUS_COLORS[detailTask.status]} />
              <Badge label={PRIORITY_LABELS[detailTask.priority]} className={PRIORITY_COLORS[detailTask.priority]} />
              <span className="text-xs text-muted ml-auto">Due {formatDate(detailTask.dueDate)}</span>
            </div>
            {detailTask.description && (
              <p className="text-sm text-muted bg-page rounded-xl p-3">{detailTask.description}</p>
            )}
            <div className="grid grid-cols-2 gap-2 text-xs text-muted border-y border-line py-2.5">
              <div><span className="text-muted">Assignee:</span> <span className="font-medium text-ink">{detailTask.assignee || 'Unassigned'}</span></div>
              <div><span className="text-muted">Start:</span> <span className="font-medium text-ink">{formatDate(detailTask.startDate)}</span></div>
              {detailTask.createdByUser && (
                <div><span className="text-muted">Created by:</span> <span className="font-medium text-ink">{detailTask.createdByUser.fullName}</span></div>
              )}
              {detailTask.completionDate && (
                <div><span className="text-muted">Completed:</span> <span className="font-medium text-emerald-700">{formatDate(detailTask.completionDate)}</span></div>
              )}
            </div>
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-ink">Comments ({comments.length})</h4>
              {loadingComments ? (
                <p className="text-xs text-muted">Loading comments…</p>
              ) : comments.length === 0 ? (
                <p className="text-xs text-muted">No comments yet. Start the discussion.</p>
              ) : (
                <ul className="space-y-2 max-h-52 overflow-y-auto">
                  {comments.map((c) => {
                    const canRemove = user?.id === c.user || user?.role === 'ADMIN' || user?.role === 'MANAGER';
                    return (
                      <li key={c.id} className="bg-page rounded-xl p-3 text-sm">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-medium text-ink text-xs">{c.author?.fullName ?? 'User'}</span>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-muted">{new Date(c.createdAt).toLocaleString()}</span>
                            {canRemove && (
                              <button onClick={() => void handleDeleteComment(c.id)} className="text-muted hover:text-red-500" aria-label="Delete comment">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                        <p className="text-muted text-xs">{c.content}</p>
                      </li>
                    );
                  })}
                </ul>
              )}
              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment…"
                  className="flex-1 px-3 py-2 rounded-lg border border-line text-sm outline-none focus:ring-2 focus:ring-primary/20"
                />
                <button
                  type="submit"
                  disabled={postingComment || !commentText.trim()}
                  className="px-3.5 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark disabled:opacity-60 inline-flex items-center gap-1"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </Modal>
      )}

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
