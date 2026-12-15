/**
 * TaskForm.tsx
 */

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { userService } from '../../services/userService';
import type { TeamMember } from '../../types/auth';
import type { Task, TaskFormData } from '../../types/task';

interface TaskFormProps {
  initial?: Partial<Task>;
  onSubmit: (data: TaskFormData) => Promise<void>;
  onCancel: () => void;
}

const PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;
const STATUSES = ['todo', 'in_progress', 'completed'] as const;

const STATUS_LABELS = { todo: 'To Do', in_progress: 'In Progress', completed: 'Completed' };
const PRIORITY_LABELS = { low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent' };

export default function TaskForm({ initial, onSubmit, onCancel }: TaskFormProps) {
  const [team, setTeam] = useState<TeamMember[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormData>({
    defaultValues: initial ?? {
      title: '',
      description: '',
      priority: 'medium',
      status: 'todo',
      assignee: '',
      assignedTo: null,
      startDate: new Date().toISOString().split('T')[0],
      dueDate: '',
    },
  });

  useEffect(() => {
    if (initial) {
      reset({
        title: initial.title,
        description: initial.description,
        priority: initial.priority,
        status: initial.status,
        assignee: initial.assignee,
        assignedTo: initial.assignedTo ?? null,
        startDate: initial.startDate,
        dueDate: initial.dueDate,
      });
    }
  }, [initial, reset]);

  useEffect(() => {
    userService
      .getDirectory()
      .then(setTeam)
      .catch(() => {
        // Keep form usable even if directory fetch fails
      });
  }, []);

  const startDate = watch('startDate');
  const assignedToValue = watch('assignedTo');

  const handleMemberSelect = (userId: string) => {
    if (!userId) {
      setValue('assignedTo', null);
      return;
    }
    const member = team.find((m) => m.id === userId);
    setValue('assignedTo', userId);
    if (member) {
      setValue('assignee', member.fullName);
    }
  };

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
          {...register('title', {
            required: 'Title is required',
            minLength: { value: 3, message: 'At least 3 characters' },
          })}
          placeholder="Task title"
          className={inputCls(!!errors.title)}
        />
        {errors.title && (
          <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>
        )}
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
              <option key={p} value={p}>
                {PRIORITY_LABELS[p]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
          <select {...register('status')} className={inputCls(false)}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Assignee */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {team.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Assign Team Member
            </label>
            <select
              value={assignedToValue ?? ''}
              onChange={(e) => handleMemberSelect(e.target.value)}
              className={inputCls(false)}
            >
              <option value="">Unassigned / Custom</option>
              {team.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fullName} ({m.role})
                </option>
              ))}
            </select>
          </div>
        )}
        <div className={team.length > 0 ? '' : 'sm:col-span-2'}>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Assignee Name
          </label>
          <input
            {...register('assignee')}
            placeholder="Name of assignee"
            className={inputCls(false)}
          />
        </div>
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
          {errors.dueDate && (
            <p className="text-xs text-red-500 mt-1">{errors.dueDate.message}</p>
          )}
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
