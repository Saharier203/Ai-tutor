import { z } from 'zod';
import { AuditLog } from '../modules/audit/audit.model';

/** Domain error carrying an HTTP status (same pattern as CurriculumError). */
export class AdminError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'AdminError';
    this.status = status;
  }
}

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export const paginationSchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(100).optional(),
  })
  .strict();

export function paginate<T>(items: T[], page: number, limit: number): Paginated<T> {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  return { items: items.slice((safePage - 1) * limit, safePage * limit), page: safePage, limit, total, totalPages };
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Best-effort audit write: never fails the primary mutation, never logs secrets. */
export async function writeAudit(entry: {
  actorId: string;
  actorEmail?: string;
  action: string;
  targetType: string;
  targetId?: string;
  previousValue?: unknown;
  newValue?: unknown;
}): Promise<void> {
  try {
    await AuditLog.create({
      actor: entry.actorId,
      actorEmail: entry.actorEmail,
      action: entry.action,
      targetType: entry.targetType,
      targetId: entry.targetId,
      previousValue: entry.previousValue,
      newValue: entry.newValue,
    });
  } catch {
    // Audit failure must not break the user-facing operation; logged by caller env.
  }
}

export function actorOf(req: { user?: { id: string; email: string } }): { actorId: string; actorEmail: string } {
  return { actorId: req.user?.id ?? 'unknown', actorEmail: req.user?.email ?? '' };
}
