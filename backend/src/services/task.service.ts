import mongoose from 'mongoose';
import { ActivityLog } from '../models/ActivityLog';
import { ITask, Task } from '../models/Task';
import { User } from '../models/User';
import { AuthenticatedUser, PaginationMeta, TaskPriority, TaskStatus } from '../types';
import { ApiError } from '../utils/ApiError';
import { getStartOfTodayUTC, parseDateInput, toDateOnlyString } from '../utils/dateUtils';
import { notificationService } from './notification.service';

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  assignee?: string;
  assignedTo?: string | null;
  startDate?: string;
  dueDate: string;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  assignee?: string;
  assignedTo?: string | null;
  startDate?: string;
  dueDate?: string;
}

export interface ListTasksQuery {
  status: 'all' | TaskStatus;
  priority: 'all' | TaskPriority;
  search: string;
  scope: 'all' | 'assigned' | 'created' | 'completed' | 'overdue';
  sortBy: 'dueDate' | 'priority' | 'createdAt' | 'title';
  sortOrder: 'asc' | 'desc';
  page: number;
  limit: number;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildTaskVisibilityFilter(user: AuthenticatedUser): Record<string, unknown> {
  if (user.role === 'ADMIN' || user.role === 'MANAGER') {
    return {};
  }
  const userId = new mongoose.Types.ObjectId(user.id);
  return {
    $or: [
      { createdBy: userId },
      { assignedTo: userId },
      { assignee: new RegExp(`^${escapeRegex(user.fullName)}$`, 'i') },
    ],
  };
}

export function canAccessTask(task: ITask, user: AuthenticatedUser): boolean {
  if (user.role === 'ADMIN' || user.role === 'MANAGER') return true;
  const isCreator = task.createdBy.toString() === user.id;
  const isAssignedById = task.assignedTo?.toString() === user.id;
  const isAssignedByName =
    Boolean(task.assignee) &&
    task.assignee.trim().toLowerCase() === user.fullName.trim().toLowerCase();
  return isCreator || isAssignedById || isAssignedByName;
}

export function canDeleteTask(task: ITask, user: AuthenticatedUser): boolean {
  if (user.role === 'ADMIN' || user.role === 'MANAGER') return true;
  return task.createdBy.toString() === user.id;
}

async function resolveAssignee(
  assignedToInput?: string | null,
  assigneeNameInput?: string
): Promise<{ assignedTo: mongoose.Types.ObjectId | null; assignee: string }> {
  if (assignedToInput && mongoose.Types.ObjectId.isValid(assignedToInput)) {
    const targetUser = await User.findById(assignedToInput);
    if (!targetUser) {
      throw new ApiError(404, 'Assigned user not found');
    }
    if (targetUser.status !== 'active') {
      throw new ApiError(400, 'Cannot assign a task to an inactive user');
    }
    return {
      assignedTo: targetUser._id,
      assignee: assigneeNameInput?.trim() || targetUser.fullName,
    };
  }

  const trimmedName = assigneeNameInput?.trim() ?? '';
  if (trimmedName) {
    const matchedUser = await User.findOne({
      status: 'active',
      $or: [
        { fullName: new RegExp(`^${escapeRegex(trimmedName)}$`, 'i') },
        { email: trimmedName.toLowerCase() },
      ],
    });
    if (matchedUser) {
      return {
        assignedTo: matchedUser._id,
        assignee: matchedUser.fullName,
      };
    }
    return { assignedTo: null, assignee: trimmedName };
  }

  return { assignedTo: null, assignee: '' };
}

export const taskService = {
  async list(
    user: AuthenticatedUser,
    query: ListTasksQuery
  ): Promise<{ tasks: unknown[]; meta: PaginationMeta }> {
    const conditions: Record<string, unknown>[] = [];

    const visibility = buildTaskVisibilityFilter(user);
    if (Object.keys(visibility).length > 0) {
      conditions.push(visibility);
    }

    if (query.status !== 'all') {
      conditions.push({ status: query.status });
    }

    if (query.priority !== 'all') {
      conditions.push({ priority: query.priority });
    }

    const userId = new mongoose.Types.ObjectId(user.id);
    if (query.scope === 'assigned') {
      conditions.push({
        $or: [
          { assignedTo: userId },
          { assignee: new RegExp(`^${escapeRegex(user.fullName)}$`, 'i') },
        ],
      });
    } else if (query.scope === 'created') {
      conditions.push({ createdBy: userId });
    } else if (query.scope === 'completed') {
      conditions.push({ status: 'completed' });
    } else if (query.scope === 'overdue') {
      conditions.push({
        status: { $ne: 'completed' },
        dueDate: { $lt: getStartOfTodayUTC() },
      });
    }

    if (query.search) {
      const regex = new RegExp(escapeRegex(query.search), 'i');
      conditions.push({
        $or: [{ title: regex }, { description: regex }, { assignee: regex }],
      });
    }

    const matchFilter = conditions.length > 0 ? { $and: conditions } : {};
    const skip = (query.page - 1) * query.limit;
    const sortDir = query.sortOrder === 'asc' ? 1 : -1;

    if (query.sortBy === 'priority') {
      const [total, aggregated] = await Promise.all([
        Task.countDocuments(matchFilter),
        Task.aggregate([
          { $match: matchFilter },
          {
            $addFields: {
              priorityWeight: {
                $switch: {
                  branches: [
                    { case: { $eq: ['$priority', 'urgent'] }, then: 4 },
                    { case: { $eq: ['$priority', 'high'] }, then: 3 },
                    { case: { $eq: ['$priority', 'medium'] }, then: 2 },
                    { case: { $eq: ['$priority', 'low'] }, then: 1 },
                  ],
                  default: 0,
                },
              },
            },
          },
          { $sort: { priorityWeight: sortDir, dueDate: 1 } },
          { $skip: skip },
          { $limit: query.limit },
        ]),
      ]);

      const ids = aggregated.map((doc) => doc._id);
      const populated = await Task.find({ _id: { $in: ids } })
        .populate('assignedTo', 'fullName email')
        .populate('createdBy', 'fullName email');

      const map = new Map(populated.map((t) => [t._id.toString(), t.toJSON()]));
      const ordered = ids.map((id) => map.get(String(id))).filter(Boolean);

      return {
        tasks: ordered,
        meta: {
          total,
          page: query.page,
          limit: query.limit,
          totalPages: Math.max(1, Math.ceil(total / query.limit)),
        },
      };
    }

    const sortSpec: Record<string, 1 | -1> = { [query.sortBy]: sortDir };
    const [total, docs] = await Promise.all([
      Task.countDocuments(matchFilter),
      Task.find(matchFilter)
        .sort(sortSpec)
        .skip(skip)
        .limit(query.limit)
        .populate('assignedTo', 'fullName email')
        .populate('createdBy', 'fullName email'),
    ]);

    return {
      tasks: docs.map((d) => d.toJSON()),
      meta: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
    };
  },

  async getById(taskId: string, user: AuthenticatedUser) {
    const task = await Task.findById(taskId)
      .populate('assignedTo', 'fullName email')
      .populate('createdBy', 'fullName email');

    if (!task) {
      throw new ApiError(404, 'Task not found');
    }

    if (!canAccessTask(task, user)) {
      throw new ApiError(403, 'You are not authorized to view this task');
    }

    return task.toJSON();
  },

  async create(input: CreateTaskInput, user: AuthenticatedUser) {
    const { assignedTo, assignee } = await resolveAssignee(input.assignedTo, input.assignee);

    const startDate = input.startDate
      ? parseDateInput(input.startDate)
      : parseDateInput(toDateOnlyString(new Date()));
    const dueDate = parseDateInput(input.dueDate);

    if (toDateOnlyString(dueDate) < toDateOnlyString(startDate)) {
      throw new ApiError(400, 'Due date must be on or after start date');
    }

    const task = await Task.create({
      title: input.title,
      description: input.description ?? '',
      priority: input.priority ?? 'medium',
      status: input.status ?? 'todo',
      assignedTo,
      assignee,
      createdBy: user.id,
      startDate,
      dueDate,
      completionDate: input.status === 'completed' ? new Date() : null,
    });

    await ActivityLog.create({
      user: user.id,
      task: task._id,
      action: 'TASK_CREATED',
      details: `${user.fullName} created task "${task.title}"`,
    });

    if (assignedTo && assignedTo.toString() !== user.id) {
      await notificationService.create({
        userId: assignedTo,
        message: `${user.fullName} assigned you to "${task.title}"`,
        type: 'TASK_ASSIGNED',
        relatedTaskId: task._id,
      });
    }

    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'fullName email')
      .populate('createdBy', 'fullName email');

    return populated!.toJSON();
  },

  async update(taskId: string, input: UpdateTaskInput, user: AuthenticatedUser) {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new ApiError(404, 'Task not found');
    }

    if (!canAccessTask(task, user)) {
      throw new ApiError(403, 'You are not authorized to modify this task');
    }

    const previousAssigneeId = task.assignedTo?.toString() ?? null;
    const previousStatus = task.status;

    if (input.title !== undefined) task.title = input.title;
    if (input.description !== undefined) task.description = input.description;
    if (input.priority !== undefined) task.priority = input.priority;
    if (input.status !== undefined) task.status = input.status;

    if (input.assignedTo !== undefined || input.assignee !== undefined) {
      const isReassigning =
        input.assignedTo !== undefined &&
        (input.assignedTo || null) !== (task.assignedTo?.toString() ?? null);

      if (
        isReassigning &&
        user.role === 'EMPLOYEE' &&
        task.createdBy.toString() !== user.id
      ) {
        throw new ApiError(403, 'Only managers, admins, or the task creator can reassign tasks');
      }

      const resolved = await resolveAssignee(
        input.assignedTo !== undefined ? input.assignedTo : task.assignedTo?.toString() ?? null,
        input.assignee !== undefined ? input.assignee : task.assignee
      );
      task.assignedTo = resolved.assignedTo;
      task.assignee = resolved.assignee;
    }

    if (input.startDate !== undefined) {
      task.startDate = input.startDate ? parseDateInput(input.startDate) : task.startDate;
    }
    if (input.dueDate !== undefined) {
      task.dueDate = parseDateInput(input.dueDate);
    }

    if (toDateOnlyString(task.dueDate) < toDateOnlyString(task.startDate)) {
      throw new ApiError(400, 'Due date must be on or after start date');
    }

    await task.save();

    await ActivityLog.create({
      user: user.id,
      task: task._id,
      action: 'TASK_UPDATED',
      details: `${user.fullName} updated task "${task.title}"`,
    });

    const newAssigneeId = task.assignedTo?.toString() ?? null;
    if (newAssigneeId && newAssigneeId !== previousAssigneeId && newAssigneeId !== user.id) {
      await notificationService.create({
        userId: newAssigneeId,
        message: `${user.fullName} assigned you to "${task.title}"`,
        type: 'TASK_ASSIGNED',
        relatedTaskId: task._id,
      });
    } else if (
      task.status === 'completed' &&
      previousStatus !== 'completed' &&
      task.createdBy.toString() !== user.id
    ) {
      await notificationService.create({
        userId: task.createdBy,
        message: `${user.fullName} completed "${task.title}"`,
        type: 'TASK_COMPLETED',
        relatedTaskId: task._id,
      });
    }

    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'fullName email')
      .populate('createdBy', 'fullName email');

    return populated!.toJSON();
  },

  async updateStatus(taskId: string, status: TaskStatus, user: AuthenticatedUser) {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new ApiError(404, 'Task not found');
    }

    if (!canAccessTask(task, user)) {
      throw new ApiError(403, 'You are not authorized to update this task status');
    }

    const previousStatus = task.status;
    task.status = status;
    await task.save();

    if (previousStatus !== status) {
      await ActivityLog.create({
        user: user.id,
        task: task._id,
        action: 'TASK_STATUS_CHANGED',
        details: `${user.fullName} moved "${task.title}" from ${previousStatus} to ${status}`,
      });

      if (status === 'completed' && task.createdBy.toString() !== user.id) {
        await notificationService.create({
          userId: task.createdBy,
          message: `${user.fullName} marked "${task.title}" as completed`,
          type: 'TASK_COMPLETED',
          relatedTaskId: task._id,
        });
      }
    }

    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'fullName email')
      .populate('createdBy', 'fullName email');

    return populated!.toJSON();
  },

  async assign(
    taskId: string,
    assignedToInput: string | null | undefined,
    assigneeNameInput: string | undefined,
    user: AuthenticatedUser
  ) {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new ApiError(404, 'Task not found');
    }

    if (
      user.role === 'EMPLOYEE' &&
      task.createdBy.toString() !== user.id
    ) {
      throw new ApiError(403, 'Only managers, admins, or the task creator can assign tasks');
    }

    const resolved = await resolveAssignee(assignedToInput, assigneeNameInput);
    task.assignedTo = resolved.assignedTo;
    task.assignee = resolved.assignee;
    await task.save();

    await ActivityLog.create({
      user: user.id,
      task: task._id,
      action: 'TASK_ASSIGNED',
      details: resolved.assignee
        ? `${user.fullName} assigned "${task.title}" to ${resolved.assignee}`
        : `${user.fullName} unassigned "${task.title}"`,
    });

    if (resolved.assignedTo && resolved.assignedTo.toString() !== user.id) {
      await notificationService.create({
        userId: resolved.assignedTo,
        message: `${user.fullName} assigned you to "${task.title}"`,
        type: 'TASK_ASSIGNED',
        relatedTaskId: task._id,
      });
    }

    const populated = await Task.findById(task._id)
      .populate('assignedTo', 'fullName email')
      .populate('createdBy', 'fullName email');

    return populated!.toJSON();
  },

  async remove(taskId: string, user: AuthenticatedUser): Promise<void> {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new ApiError(404, 'Task not found');
    }

    if (!canDeleteTask(task, user)) {
      throw new ApiError(403, 'You are not authorized to delete this task');
    }

    await task.deleteOne();

    await ActivityLog.create({
      user: user.id,
      task: null,
      action: 'TASK_DELETED',
      details: `${user.fullName} deleted task "${task.title}"`,
    });
  },
};
