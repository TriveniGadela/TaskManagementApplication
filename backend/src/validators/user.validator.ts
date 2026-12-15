import mongoose from 'mongoose';
import { z } from 'zod';

export const userIdParamSchema = z.object({
  id: z.string().refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid user ID',
  }),
});

export const updateUserRoleSchema = z.object({
  role: z.enum(['ADMIN', 'MANAGER', 'EMPLOYEE']),
});

export const updateUserStatusSchema = z.object({
  status: z.enum(['active', 'inactive']),
});

export const userQuerySchema = z.object({
  search: z.string().trim().max(100).optional().default(''),
  role: z.enum(['all', 'ADMIN', 'MANAGER', 'EMPLOYEE']).optional().default('all'),
  status: z.enum(['all', 'active', 'inactive']).optional().default('all'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(50),
});
