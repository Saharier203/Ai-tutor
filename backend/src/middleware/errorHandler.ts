import { NextFunction, Request, Response } from 'express';
import { fail } from '../shared/response';

export function notFoundHandler(req: Request, res: Response): void {
  res
    .status(404)
    .json(fail(`Route not found: ${req.method} ${req.originalUrl}`));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof Error) {
    console.error(err);
  } else {
    console.error('Unknown error:', err);
  }
  res.status(500).json(fail('Internal server error'));
}
