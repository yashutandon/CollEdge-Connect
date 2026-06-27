import type { Request } from 'express';

/**
 * Generic typed request helpers so controllers get autocomplete
 * and compile-time checks on params/query/body instead of `any`.
 *
 * Note: `body`/`query`/`params` stay as Express's own types here.
 * The zod-validated, coerced, defaulted data lives on `validated`
 * (populated by the `validate` middleware) — controllers should
 * read from `req.validated.*` rather than the raw Express fields.
 *
 * `validated` is typed as optional so a plain `Request` (what Express's
 * router methods produce) structurally satisfies `TypedRequest` — the
 * `validate` middleware is what actually guarantees it's populated by
 * the time a controller runs.
 */
export interface TypedRequest<
  TBody = unknown,
  TQuery extends Record<string, unknown> = Record<string, unknown>,
  TParams extends Record<string, string> = Record<string, string>,
> extends Request {
  validated?: {
    body: TBody;
    query: TQuery;
    params: TParams;
  };
}

/**
 * Reads `req.validated`, throwing a clear programmer error if a route
 * forgot to apply the `validate` middleware before its controller.
 */
export function getValidated<T extends TypedRequest>(req: T): NonNullable<T['validated']> {
  if (!req.validated) {
    throw new Error(
      `Route handler for ${req.method} ${req.path} expected validated request data, ` +
        'but none was found. Did you forget to apply the `validate` middleware?',
    );
  }
  return req.validated;
}
