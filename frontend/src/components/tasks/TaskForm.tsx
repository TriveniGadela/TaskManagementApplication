/**
 * TaskForm.tsx
 *
 * LEARNING NOTE – React Hook Form:
 * `useForm` manages form state, validation and submission without re-rendering
 * the whole component on every keystroke (unlike controlled inputs with useState).
 *
 * Key concepts:
 *  • `register`  – connects an input to the form.
 *  • `handleSubmit` – runs validation then calls our onSubmit function.
 *  • `formState.errors` – contains validation error messages.
 *  • `watch` – reads a field value live (used to validate dueDate > startDate).
 *  • `reset` – pre-fills the form when editing an existing task.
 */

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import type { Task, TaskFormData } from '../../types/task';

interface TaskFormProps {
  initial?: Task;
  onSubmit: (data: TaskFormData) => Promise<void>;
  onCancel: () => void;
}

const PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;
const STATUSES   = ['todo', 'in_progress', 'completed'] as const;

const STATUS_LABELS = { todo: 'To Do', in_progress: 'In Progress', completed: 'Completed' };
const PRIORITY_LABELS = { low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent' };

export default function TaskForm({ initial, onSubmit, onCancel }: TaskFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormData>({
    defaultValues: initial ?? {
      title: '', description: '', priority: 'medium',
      status: 'todo', assignee: '',
      startDate: new Date().toISOString().split('T')[0],
      dueDate: '',
    },
  });

  // When editing, pre-fill the form with the existing task's values.
  useEffect(() => { if (initial) reset(initial); }, [initial, reset]);

  const startDate = watch('startDate');

  const inputCls = (hasError: boolean) =>
    `w-full px-3 py-2 rounded-lg border text-sm transition-colors outline-none
     focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400
     ${hasError ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white'}`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          Title <span className="text-red-500">*</span>
        </label>
        <input
          {...register('title', { required: 'Title is required', minLength: { value: 3, message: 'At least 3 characters' } })}
          placeholder="Task title"
          className={inputCls(!!errors.title)}
        />
        {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
        <textarea
          {...register('description')}
          rows={3}
          placeholder="Optional description…"
          className={`${inputCls(false)} resize-none`}
        />
      </div>

      {/* Priority + Status */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
          <select {...register('priority')} className={inputCls(false)}>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
          <select {...register('status')} className={inputCls(false)}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Assignee */}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">Assignee</label>
        <input
          {...register('assignee')}
          placeholder="Name of assignee"
          className={inputCls(false)}
        />
      </div>

      {/* Start date + Due date */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
          <input type="date" {...register('startDate')} className={inputCls(false)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Due Date <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            {...register('dueDate', {
              required: 'Due date is required',
              validate: (val) =>
                !startDate || val >= startDate || 'Due date must be after start date',
            })}
            className={inputCls(!!errors.dueDate)}
          />
          {errors.dueDate && <p className="text-xs text-red-500 mt-1">{errors.dueDate.message}</p>}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 disabled:opacity-60 transition-colors"
        >
          {isSubmitting ? 'Saving…' : initial ? 'Save Changes' : 'Create Task'}
        </button>
      </div>
    </form>
  );
}
