import type { NextFunction, Request, Response } from 'express';

type AsyncRouteHandler<Req extends Request = Request> = (
  req: Req,
  res: Response,
  next: NextFunction,
) => Promise<void>;

/**
 * Wraps an async controller so thrown errors (or rejected promises)
 * are forwarded to Express's error-handling middleware instead of
 * crashing the process or requiring a try/catch in every controller.
 */
export function asyncHandler<Req extends Request = Request>(
  handler: AsyncRouteHandler<Req>,
): (req: Req, res: Response, next: NextFunction) => void {
  return (req, res, next) => {
    handler(req, res, next).catch(next);
  };
}
