import type { Response } from 'express';
import type { ApiSuccessResponse, PaginationMeta } from '../types/task.types.js';

/**
 * Every successful response uses the same envelope shape, so the
 * frontend's API client can parse responses generically.
 */
export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
  meta?: PaginationMeta,
): void {
  const body: ApiSuccessResponse<T> = {
    success: true,
    data,
    ...(meta ? { meta } : {}),
  };
  res.status(statusCode).json(body);
}
