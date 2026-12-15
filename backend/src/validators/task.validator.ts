import mongoose from 'mongoose';
import { z } from 'zod';
import { toDateOnlyString } from '../utils/dateUtils';

const objectIdOrEmpty = z
  .string()
  .trim()
  .refine((val) => val === '' || mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid user ID format',
  })
  .nullable()
  .optional();

const dateStringSchema = z
  .string()
  .trim()
  .refine((val) => val === '' || !Number.isNaN(new Date(val).getTime()), {
    message: 'Invalid date format',
  });

export const createTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, 'Title must be at least 3 characters')
      .max(200, 'Title cannot exceed 200 characters'),
    description: z.string().trim().max(5000).optional().default(''),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
    status: z.enum(['todo', 'in_progress', 'completed']).default('todo'),
    assignee: z.string().trim().max(100).optional().default(''),
    assignedTo: objectIdOrEmpty,
    startDate: dateStringSchema.optional(),
    dueDate: dateStringSchema.refine((val) => val.length > 0, {
      message: 'Due date is required',
    }),
  })
  .refine(
    (data) => {
      const start = data.startDate
        ? toDateOnlyString(data.startDate)
        : toDateOnlyString(new Date());
      const due = toDateOnlyString(data.dueDate);
      return due >= start;
    },
    {
      message: 'Due date must be on or after start date',
      path: ['dueDate'],
    }
  );

export const updateTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3, 'Title must be at least 3 characters')
      .max(200, 'Title cannot exceed 200 characters')
      .optional(),
    description: z.string().trim().max(5000).optional(),
    priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
    status: z.enum(['todo', 'in_progress', 'completed']).optional(),
    assignee: z.string().trim().max(100).optional(),
    assignedTo: objectIdOrEmpty,
    startDate: dateStringSchema.optional(),
    dueDate: dateStringSchema.optional(),
  })
  .refine(
    (data) => {
      if (!data.startDate || !data.dueDate) return true;
      return toDateOnlyString(data.dueDate) >= toDateOnlyString(data.startDate);
    },
    {
      message: 'Due date must be on or after start date',
      path: ['dueDate'],
    }
  );

export const updateTaskStatusSchema = z.object({
  status: z.enum(['todo', 'in_progress', 'completed']),
});

export const assignTaskSchema = z.object({
  assignedTo: objectIdOrEmpty,
  assignee: z.string().trim().max(100).optional(),
});

export const taskQuerySchema = z.object({
  status: z.enum(['all', 'todo', 'in_progress', 'completed']).optional().default('all'),
  priority: z.enum(['all', 'low', 'medium', 'high', 'urgent']).optional().default('all'),
  search: z.string().trim().max(100).optional().default(''),
  scope: z
    .enum(['all', 'assigned', 'created', 'completed', 'overdue'])
    .optional()
    .default('all'),
  sortBy: z
    .enum(['dueDate', 'priority', 'createdAt', 'title'])
    .optional()
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(200).optional().default(100),
});

export const taskIdParamSchema = z.object({
  id: z.string().refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: 'Invalid task ID',
  }),
});
