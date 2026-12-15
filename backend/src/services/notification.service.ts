import mongoose from 'mongoose';
import { INotification, Notification } from '../models/Notification';
import { NotificationType } from '../types';
import { ApiError } from '../utils/ApiError';

interface CreateNotificationInput {
  userId: string | mongoose.Types.ObjectId;
  message: string;
  type: NotificationType;
  relatedTaskId?: string | mongoose.Types.ObjectId | null;
}

export const notificationService = {
  async create(input: CreateNotificationInput): Promise<INotification> {
    return Notification.create({
      user: input.userId,
      message: input.message,
      type: input.type,
      relatedTask: input.relatedTaskId ?? null,
    });
  },

  async getForUser(userId: string, unreadOnly = false) {
    const filter: Record<string, unknown> = { user: userId };
    if (unreadOnly) filter.isRead = false;

    const [notifications, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).limit(50),
      Notification.countDocuments({ user: userId, isRead: false }),
    ]);

    return { notifications, unreadCount };
  },

  async markAsRead(notificationId: string, userId: string): Promise<INotification> {
    const notification = await Notification.findById(notificationId);
    if (!notification) {
      throw new ApiError(404, 'Notification not found');
    }
    if (notification.user.toString() !== userId) {
      throw new ApiError(403, 'You are not authorized to update this notification');
    }

    notification.isRead = true;
    await notification.save();
    return notification;
  },

  async markAllAsRead(userId: string): Promise<{ modifiedCount: number }> {
    const result = await Notification.updateMany(
      { user: userId, isRead: false },
      { $set: { isRead: true } }
    );
    return { modifiedCount: result.modifiedCount };
  },
};
