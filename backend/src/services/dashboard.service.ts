import mongoose from 'mongoose';
import { ActivityLog } from '../models/ActivityLog';
import { Task } from '../models/Task';
import { AuthenticatedUser } from '../types';
import { getStartOfTodayUTC, toDateOnlyString } from '../utils/dateUtils';
import { buildTaskVisibilityFilter } from './task.service';

export const dashboardService = {
  async getDashboardData(user: AuthenticatedUser) {
    const visibility = buildTaskVisibilityFilter(user);
    const todayStart = getStartOfTodayUTC();
    const userId = new mongoose.Types.ObjectId(user.id);

    const [
      total,
      pending,
      inProgress,
      completed,
      overdue,
      assignedToMe,
      priorityAgg,
      recentTasksDocs,
      upcomingDeadlinesDocs,
      allVisibleForWeekly,
      recentActivities,
    ] = await Promise.all([
      Task.countDocuments(visibility),
      Task.countDocuments({ ...visibility, status: 'todo' }),
      Task.countDocuments({ ...visibility, status: 'in_progress' }),
      Task.countDocuments({ ...visibility, status: 'completed' }),
      Task.countDocuments({
        ...visibility,
        status: { $ne: 'completed' },
        dueDate: { $lt: todayStart },
      }),
      Task.countDocuments({
        $or: [{ assignedTo: userId }, { assignee: user.fullName }],
      }),
      Task.aggregate([
        ...(Object.keys(visibility).length ? [{ $match: visibility }] : []),
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      Task.find(visibility)
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('assignedTo', 'fullName email')
        .populate('createdBy', 'fullName email'),
      Task.find({
        ...visibility,
        status: { $ne: 'completed' },
        dueDate: { $gte: todayStart },
      })
        .sort({ dueDate: 1 })
        .limit(5)
        .populate('assignedTo', 'fullName email')
        .populate('createdBy', 'fullName email'),
      Task.find({
        ...visibility,
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      }).select('createdAt dueDate status completionDate'),
      ActivityLog.find(
        user.role === 'ADMIN' || user.role === 'MANAGER' ? {} : { user: userId }
      )
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('user', 'fullName email'),
    ]);

    const priorityDistribution = {
      low: 0,
      medium: 0,
      high: 0,
      urgent: 0,
    };
    for (const row of priorityAgg) {
      if (row._id in priorityDistribution) {
        priorityDistribution[row._id as keyof typeof priorityDistribution] = row.count;
      }
    }

    const statusDistribution = {
      todo: pending,
      in_progress: inProgress,
      completed,
    };

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeklyActivity = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dateStr = toDateOnlyString(d);
      const dayLabel = days[d.getDay()];

      const createdCount = allVisibleForWeekly.filter(
        (t) => toDateOnlyString(t.createdAt) === dateStr
      ).length;
      const completedCount = allVisibleForWeekly.filter(
        (t) =>
          t.status === 'completed' &&
          (toDateOnlyString(t.completionDate) === dateStr ||
            toDateOnlyString(t.dueDate) === dateStr)
      ).length;

      return {
        day: dayLabel,
        date: dateStr,
        created: createdCount,
        completed: completedCount,
      };
    });

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      stats: {
        total,
        pending,
        inProgress,
        completed,
        overdue,
        assignedToMe,
        completionRate,
      },
      statusDistribution,
      priorityDistribution,
      weeklyActivity,
      recentTasks: recentTasksDocs.map((t) => t.toJSON()),
      upcomingDeadlines: upcomingDeadlinesDocs.map((t) => t.toJSON()),
      recentActivities: recentActivities.map((a) => a.toJSON()),
    };
  },
};
