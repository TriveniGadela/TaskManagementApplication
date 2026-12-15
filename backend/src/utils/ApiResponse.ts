import { Response } from 'express';
import { PaginationMeta } from '../types';

export interface JsonResponseBody<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: PaginationMeta;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
  message?: string,
  meta?: PaginationMeta
): Response {
  const payload: JsonResponseBody<T> = {
    success: true,
    data,
    ...(message ? { message } : {}),
    ...(meta ? { meta } : {}),
  };
  return res.status(statusCode).json(payload);
}
