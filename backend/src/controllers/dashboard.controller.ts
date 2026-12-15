import { Response } from 'express';
import { dashboardService } from '../services/dashboard.service';
import { AuthRequest } from '../types';
import { sendSuccess } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const dashboardController = {
  getStats: asyncHandler<AuthRequest>(async (req, res: Response) => {
    const data = await dashboardService.getDashboardData(req.user!);
    return sendSuccess(res, data, 200);
  }),
};
