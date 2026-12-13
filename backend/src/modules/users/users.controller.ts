import { NextFunction, Request, Response } from 'express';
import { ok } from '../../shared/response';

export function handleGetMe(req: Request, res: Response, next: NextFunction): void {
  try {
    const user = req.user;
    if (!user) {
      // Unreachable when mounted behind requireAuth — kept as a 500 guard
      // rather than a silent 401, so a wiring mistake is loud.
      next(new Error('Authenticated route reached without req.user'));
      return;
    }
    res.status(200).json(ok(user));
  } catch (err) {
    next(err);
  }
}
