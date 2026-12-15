import { Response } from 'express';
import { ListTasksQuery, taskService } from '../services/task.service';
import { AuthRequest } from '../types';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const taskController = {
  list: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const query = req.query as unknown as ListTasksQuery;
    const { tasks, meta } = await taskService.list(req.user!, query);
    return sendSuccess(res, tasks, 200, undefined, meta);
  }),

  getById: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const task = await taskService.getById(req.params.id, req.user!);
    return sendSuccess(res, task, 200);
  }),

  create: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const task = await taskService.create(req.body, req.user!);
    return sendSuccess(res, task, 201, 'Task created successfully');
  }),

  update: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const task = await taskService.update(req.params.id, req.body, req.user!);
    return sendSuccess(res, task, 200, 'Task updated successfully');
  }),

  updateStatus: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const task = await taskService.updateStatus(
      req.params.id,
      req.body.status,
      req.user!
    );
    return sendSuccess(res, task, 200, 'Task status updated');
  }),

  assign: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const task = await taskService.assign(
      req.params.id,
      req.body.assignedTo,
      req.body.assignee,
      req.user!
    );
    return sendSuccess(res, task, 200, 'Task assignment updated');
  }),

  remove: asyncHandler<AuthRequest>(async (req, res: Response) => {
    await taskService.remove(req.params.id, req.user!);
    return sendSuccess(res, null, 200, 'Task deleted successfully');
  }),
};
