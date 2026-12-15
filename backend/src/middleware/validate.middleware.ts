import { NextFunction, Request, Response } from 'express';
import { ZodError, ZodSchema } from 'zod';
import { ApiError } from '../utils/ApiError';

type ValidationPart = 'body' | 'query' | 'params';

export function validate(schema: ZodSchema, part: ValidationPart = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      const firstIssue = result.error.issues[0];
      const message = firstIssue?.message ?? 'Validation failed';
      next(new ApiError(400, message, formatZodError(result.error)));
      return;
    }
    (req as unknown as Record<string, unknown>)[part] = result.data;
    next();
  };
}

function formatZodError(error: ZodError) {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}
