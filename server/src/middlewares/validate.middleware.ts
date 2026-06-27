import type { NextFunction, Request, Response } from 'express';
import { z, ZodError, type ZodType } from 'zod';
import { ApiError } from '../utils/ApiError.js';

type ValidationTarget = 'body' | 'query' | 'params';

/**
 * Flattens a ZodError into { field: [messages] } so the response
 * shape matches what the frontend form layer expects.
 */
function flattenZodError(error: ZodError): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join('.') : '_root';
    fieldErrors[key] = [...(fieldErrors[key] ?? []), issue.message];
  }
  return fieldErrors;
}

/**
 * Express 5 types `req.query`/`req.body`/`req.params` strictly (e.g. `query`
 * is `ParsedQs`), so overwriting them with parsed/coerced Zod output would
 * fight the framework's own types. Instead we stash the validated,
 * defaulted, coerced result on `req.validated[target]` and have controllers
 * read from there via the `TypedRequest` helper.
 */
export function validate(schema: ZodType, target: ValidationTarget = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      next(ApiError.badRequest('Validation failed', flattenZodError(result.error)));
      return;
    }

    const withValidated = req as Request & { validated?: Record<ValidationTarget, unknown> };
    withValidated.validated = { ...withValidated.validated, [target]: result.data } as Record<
      ValidationTarget,
      unknown
    >;
    next();
  };
}

export { z };
