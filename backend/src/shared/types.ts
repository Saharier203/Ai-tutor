export const ROLES = ['student', 'staff', 'admin'] as const;
export type Role = (typeof ROLES)[number];

/**
 * Minimal identity attached to `req.user` by the auth middleware.
 * Loaded from the database on every request — never trusted from the client
 * or from token claims other than `sub`. Never contains `passwordHash`.
 */
export interface AuthenticatedUser {
  id: string;
  email: string;
  role: Role;
  createdAt: Date;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
