import { NextFunction, Request, Response } from 'express';
import { AppConfig } from '../config/env';
import { User } from '../modules/users/user.model';
import { fail } from '../shared/response';
import { TokenConfigError, verifyAccessToken } from '../shared/token';
import { Role } from '../shared/types';

const MISSING_CREDENTIALS = 'Authentication required';
const INVALID_CREDENTIALS = 'Invalid or expired token';
const FORBIDDEN = 'Forbidden';

/**
 * Requires a valid `Authorization: Bearer <token>` header.
 *
 * The token is verified (HS256 pinned) and its `sub` is used to load the
 * user from MongoDB on every request, so `req.user.role` always reflects the
 * current database role — a stale or forged role claim in a token is never
 * used for authorization. `passwordHash` is never selected or attached.
 */
export function requireAuth(config: AppConfig) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const header = req.headers.authorization;
    if (!header) {
      res.status(401).json(fail(MISSING_CREDENTIALS));
      return;
    }

    const parts = header.split(/\s+/);
    if (parts.length !== 2 || parts[0] !== 'Bearer' || parts[1].length === 0) {
      res.status(401).json(fail(INVALID_CREDENTIALS));
      return;
    }

    let sub: string;
    try {
      ({ sub } = verifyAccessToken(parts[1], config));
    } catch (err) {
      if (err instanceof TokenConfigError) {
        next(err);
        return;
      }
      res.status(401).json(fail(INVALID_CREDENTIALS));
      return;
    }

    try {
      const user = await User.findById(sub).select('email role createdAt isActive');
      if (user && user.isActive === false) {
        res.status(401).json(fail(INVALID_CREDENTIALS));
        return;
      }
      if (!user) {
        res.status(401).json(fail(INVALID_CREDENTIALS));
        return;
      }
      req.user = {
        id: String(user._id),
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
      };
      next();
    } catch (err) {
      next(err);
    }
  };
}

/**
 * Requires `req.user.role` to be one of `roles`. Mount only behind
 * `requireAuth` — a missing `req.user` is a wiring mistake, so it is a 500
 * (same guard style as `users.controller.ts`), never a silent 401.
 * Added in Phase 3.1; `requireAuth` above is unchanged.
 */
export function requireRole(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = req.user;
    if (!user) {
      next(new Error('Role-protected route reached without req.user'));
      return;
    }
    if (!roles.includes(user.role)) {
      res.status(403).json(fail(FORBIDDEN));
      return;
    }
    next();
  };
}
