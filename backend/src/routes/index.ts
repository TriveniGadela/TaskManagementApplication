import { Router } from 'express';
import mongoose from 'mongoose';
import authRoutes from './auth.routes';
import commentRoutes from './comment.routes';
import dashboardRoutes from './dashboard.routes';
import notificationRoutes from './notification.routes';
import taskRoutes from './task.routes';
import userRoutes from './user.routes';

const router = Router();

router.get('/health', (_req, res) => {
  const readyStateMap: Record<number, string> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  res.status(200).json({
    success: true,
    status: 'ok',
    database: readyStateMap[mongoose.connection.readyState] ?? 'unknown',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/tasks', taskRoutes);
router.use('/comments', commentRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/notifications', notificationRoutes);

export default router;
