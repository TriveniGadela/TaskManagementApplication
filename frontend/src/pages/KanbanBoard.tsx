/**
 * KanbanBoard.tsx
 *
 * LEARNING NOTE – Drag and Drop (HTML5 API):
 * We use the browser's native drag-and-drop API (no extra library needed).
 *  • `draggable` attribute makes an element draggable.
 *  • `onDragStart` stores the dragged task's id in the DataTransfer object.
 *  • `onDragOver` prevents the default "no drop" behaviour.
 *  • `onDrop` reads the task id and calls updateTaskStatus with the column's status.
 *
 * LEARNING NOTE – Optimistic UI:
 * We call updateTaskStatus immediately. If it fails, toast shows an error.
 * The mock service always succeeds, but the real API might not.
 */

import { Plus } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import Badge from '../components/common/Badge';
import { ErrorBanner, LoadingSpinner } from '../components/common/Feedback';
import Modal from '../components/common/Modal';
import TaskForm from '../components/tasks/TaskForm';
import { useTasks } from '../hooks/useTasks';
import type { Status, Task, TaskFormData } from '../types/task';
import { PRIORITY_COLORS, PRIORITY_LABELS, formatDate, isOverdue } from '../utils';

const COLUMNS: { status: Status; label: string; headerColor: string }[] = [
  { status: 'todo',        label: 'To Do',      headerColor: 'bg-slate-100 text-slate-600' },
  { status: 'in_progress', label: 'In Progress', headerColor: 'bg-indigo-100 text-indigo-700' },
  { status: 'completed',   label: 'Completed',   headerColor: 'bg-emerald-100 text-emerald-700' },
];

export default function KanbanBoard() {
  const { tasks, loading, error, updateTaskStatus, createTask } = useTasks();
  const [dragOverCol, setDragOverCol] = useState<Status | null>(null);

  // Track which column's + button was clicked so the form pre-sets the status.
  const [addingToStatus, setAddingToStatus] = useState<Status | null>(null);

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDrop = async (e: React.DragEvent, newStatus: Status) => {
    e.preventDefault();
    setDragOverCol(null);
    const taskId = e.dataTransfer.getData('taskId');
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === newStatus) return;
    try {
      await updateTaskStatus(taskId, newStatus);
      toast.success(`Moved to ${newStatus.replace('_', ' ')}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleCreate = async (data: TaskFormData) => {
    try {
      await createTask(data);
      toast.success('Task created');
      setAddingToStatus(null);
    } catch {
      toast.error('Failed to create task');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="p-6 h-full flex flex-col gap-5">
      {error && <ErrorBanner message={error} />}

      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Task Board</h1>
          <p className="text-sm text-slate-500 mt-0.5">Drag cards between columns to update status</p>
        </div>
      </div>

      {/* Columns */}
      <div className="flex gap-4 overflow-x-auto pb-4 flex-1">
        {COLUMNS.map(({ status, label, headerColor }) => {
          const columnTasks = tasks.filter((t) => t.status === status);
          const isOver = dragOverCol === status;

          return (
            <div
              key={status}
              onDragOver={(e) => { e.preventDefault(); setDragOverCol(status); }}
              onDragLeave={() => setDragOverCol(null)}
              onDrop={(e) => handleDrop(e, status)}
              className={`flex flex-col gap-3 min-w-72 w-72 shrink-0 rounded-2xl p-3 transition-colors ${
                isOver ? 'bg-indigo-50 ring-2 ring-indigo-300' : 'bg-slate-100/60'
              }`}
            >
              {/* Column header */}
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${headerColor}`}>{label}</span>
                  <span className="text-xs text-slate-400 font-medium">{columnTasks.length}</span>
                </div>
                {/* Per-column add button — pre-sets the status in the form */}
                <button
                  onClick={() => setAddingToStatus(status)}
                  className="p-1 rounded-lg hover:bg-white text-slate-400 hover:text-indigo-600 transition-colors"
                  aria-label={`Add task to ${label}`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Cards */}
              <div className="flex flex-col gap-2 flex-1 min-h-16">
                {columnTasks.map((task) => (
                  <KanbanCard key={task.id} task={task} onDragStart={handleDragStart} />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal — initial status is pre-set to the column that was clicked */}
      {addingToStatus && (
        <Modal title={`New Task — ${COLUMNS.find(c => c.status === addingToStatus)?.label}`} onClose={() => setAddingToStatus(null)}>
          <TaskForm
            initial={{ title: '', description: '', priority: 'medium', status: addingToStatus, assignee: '', startDate: new Date().toISOString().split('T')[0], dueDate: '' }}
            onSubmit={handleCreate}
            onCancel={() => setAddingToStatus(null)}
          />
        </Modal>
      )}
    </div>
  );
}

// ─── Kanban Card ───────────────────────────────────────────────────────────────
interface KanbanCardProps {
  task: Task;
  onDragStart: (e: React.DragEvent, id: string) => void;
}

function KanbanCard({ task, onDragStart }: KanbanCardProps) {
  const overdue = isOverdue(task);
  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      className="bg-white rounded-xl p-3.5 shadow-sm border border-slate-100 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow select-none"
    >
      <p className={`text-sm font-medium leading-snug ${overdue ? 'text-red-600' : 'text-slate-800'}`}>
        {task.title}
      </p>
      {task.description && (
        <p className="text-xs text-slate-400 mt-1 line-clamp-2">{task.description}</p>
      )}
      <div className="flex items-center justify-between mt-3 gap-2">
        <Badge label={PRIORITY_LABELS[task.priority]} className={PRIORITY_COLORS[task.priority]} />
        <span className={`text-xs ${overdue ? 'text-red-400' : 'text-slate-400'}`}>
          {formatDate(task.dueDate)}
        </span>
      </div>
      {task.assignee && (
        <div className="flex items-center gap-1.5 mt-2">
          <div className="w-5 h-5 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-semibold">
            {task.assignee[0].toUpperCase()}
          </div>
          <span className="text-xs text-slate-500">{task.assignee}</span>
        </div>
      )}
    </div>
  );
}
