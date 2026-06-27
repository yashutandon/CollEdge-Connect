import type { NextFunction, Request, Response } from 'express';
import { Error as MongooseError } from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';
import { isProduction } from '../config/env.js';
import type { ApiErrorResponse } from '../types/task.types.js';

/**
 * Translates a Mongoose validation error into the same
 * { field: [messages] } shape used by the zod validator,
 * so the client never has to special-case the error source.
 */
function fromMongooseValidationError(
  error: MongooseError.ValidationError,
): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  for (const [field, err] of Object.entries(error.errors)) {
    errors[field] = [err.message];
  }
  return errors;
}

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  let apiError: ApiError;

  if (err instanceof ApiError) {
    apiError = err;
  } else if (err instanceof MongooseError.ValidationError) {
    apiError = ApiError.badRequest('Validation failed', fromMongooseValidationError(err));
  } else if (err instanceof MongooseError.CastError) {
    apiError = ApiError.badRequest(`Invalid value for field "${err.path}"`);
  } else if (
    err &&
    typeof err === 'object' &&
    'code' in err &&
    (err as { code: unknown }).code === 11000
  ) {
    apiError = ApiError.conflict('A task with this title already exists');
  } else {
    const message = err instanceof Error ? err.message : 'Internal server error';
    apiError = ApiError.internal(message);
  }

  if (!apiError.isOperational) {
    logger.error('Unhandled error', {
      message: apiError.message,
      stack: err instanceof Error ? err.stack : undefined,
    });
  }

  const response: ApiErrorResponse = {
    success: false,
    message: apiError.isOperational || !isProduction ? apiError.message : 'Internal server error',
    ...(apiError.errors ? { errors: apiError.errors } : {}),
  };

  res.status(apiError.statusCode).json(response);
}
