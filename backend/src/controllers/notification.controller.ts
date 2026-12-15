import { Response } from 'express';
import { notificationService } from '../services/notification.service';
import { AuthRequest } from '../types';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const notificationController = {
  list: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const unreadOnly = req.query.unreadOnly === 'true';
    const result = await notificationService.getForUser(req.user!.id, unreadOnly);
    return sendSuccess(res, result, 200);
  }),

  markAsRead: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const updated = await notificationService.markAsRead(req.params.id, req.user!.id);
    return sendSuccess(res, updated, 200, 'Notification marked as read');
  }),

  markAllAsRead: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const result = await notificationService.markAllAsRead(req.user!.id);
    return sendSuccess(res, result, 200, 'All notifications marked as read');
  }),
};
