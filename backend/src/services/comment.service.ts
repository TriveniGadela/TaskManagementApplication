import { ActivityLog } from '../models/ActivityLog';
import { Comment } from '../models/Comment';
import { Task } from '../models/Task';
import { AuthenticatedUser } from '../types';
import { ApiError } from '../utils/ApiError';
import { notificationService } from './notification.service';
import { canAccessTask } from './task.service';

export const commentService = {
  async listByTask(taskId: string, user: AuthenticatedUser) {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new ApiError(404, 'Task not found');
    }
    if (!canAccessTask(task, user)) {
      throw new ApiError(403, 'You are not authorized to view comments on this task');
    }

    const comments = await Comment.find({ task: taskId })
      .sort({ createdAt: 1 })
      .populate('user', 'fullName email role');

    return comments.map((c) => c.toJSON());
  },

  async create(taskId: string, content: string, user: AuthenticatedUser) {
    const task = await Task.findById(taskId);
    if (!task) {
      throw new ApiError(404, 'Task not found');
    }
    if (!canAccessTask(task, user)) {
      throw new ApiError(403, 'You are not authorized to comment on this task');
    }

    const comment = await Comment.create({
      task: taskId,
      user: user.id,
      content,
    });

    await ActivityLog.create({
      user: user.id,
      task: task._id,
      action: 'TASK_COMMENT',
      details: `${user.fullName} commented on "${task.title}"`,
    });

    const recipientIds = new Set<string>();
    if (task.createdBy.toString() !== user.id) {
      recipientIds.add(task.createdBy.toString());
    }
    if (task.assignedTo && task.assignedTo.toString() !== user.id) {
      recipientIds.add(task.assignedTo.toString());
    }

    await Promise.all(
      Array.from(recipientIds).map((recipientId) =>
        notificationService.create({
          userId: recipientId,
          message: `${user.fullName} commented on "${task.title}"`,
          type: 'TASK_COMMENT',
          relatedTaskId: task._id,
        })
      )
    );

    const populated = await Comment.findById(comment._id).populate(
      'user',
      'fullName email role'
    );
    return populated!.toJSON();
  },

  async remove(commentId: string, user: AuthenticatedUser): Promise<void> {
    const comment = await Comment.findById(commentId);
    if (!comment) {
      throw new ApiError(404, 'Comment not found');
    }

    const isAuthor = comment.user.toString() === user.id;
    const isPrivileged = user.role === 'ADMIN' || user.role === 'MANAGER';

    if (!isAuthor && !isPrivileged) {
      throw new ApiError(403, 'You are not authorized to delete this comment');
    }

    await comment.deleteOne();
  },
};
