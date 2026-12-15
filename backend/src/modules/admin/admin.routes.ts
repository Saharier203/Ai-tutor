import { NextFunction, Request, Response, RequestHandler, Router } from 'express';
import type { z } from 'zod';
import type { AppConfig } from '../../config/env';
import { requireAuth, requireRole } from '../../middleware/auth';
import { fail, ok } from '../../shared/response';
import { parseInput } from '../../shared/validation';
import { AdminError, actorOf } from '../../shared/admin';
import {
  adminListQuerySchema,
  auditListQuerySchema,
  complaintListQuerySchema,
  complaintResolveSchema,
  contentSchema,
  notificationSchema,
  paymentListQuerySchema,
  planSchema,
  resourceSchema,
  uploadValidateSchema,
  userStatusSchema,
  validateUpload,
} from './admin.validation';
import * as svc from './admin.service';

export function createAdminRouter(config: AppConfig): Router {
  const router = Router();
  const staff: RequestHandler[] = [requireAuth(config), requireRole('staff', 'admin')];

  async function send<T>(res: Response, next: NextFunction, status: number, fn: () => Promise<T>) {
    try { res.status(status).json(ok(await fn())); }
    catch (err) { if (err instanceof AdminError) { res.status(err.status).json(fail(err.message)); return; } next(err); }
  }
  function parse<T>(schema: z.ZodType<T>, input: unknown, res: Response): T | undefined {
    const { data, message } = parseInput(schema, input);
    if (data === undefined) { res.status(400).json(fail(message as string)); return undefined; }
    return data;
  }

  // Users
  router.get('/users', ...staff, async (req, res, next) => { const q = parse(adminListQuerySchema, req.query, res); if (!q) return; await send(res, next, 200, () => svc.listUsers(q)); });
  router.get('/users/:userId', ...staff, async (req, res, next) => { await send(res, next, 200, () => svc.getUserDetail(String(req.params.userId))); });
  router.patch('/users/:userId/status', ...staff, async (req, res, next) => { const b = parse(userStatusSchema, req.body, res); if (!b) return; await send(res, next, 200, () => svc.setUserActive(String(req.params.userId), b.isActive, actorOf(req))); });

  // Plans & payments (view/review only — no gateway activation)
  router.get('/plans', ...staff, async (_req, res, next) => { await send(res, next, 200, () => svc.listPlans()); });
  router.post('/plans', ...staff, async (req, res, next) => { const b = parse(planSchema, req.body, res); if (!b) return; await send(res, next, 201, () => svc.createPlan(b, actorOf(req))); });
  router.patch('/plans/:planId', ...staff, async (req, res, next) => { const b = parse(planSchema.partial(), req.body, res); if (!b) return; await send(res, next, 200, () => svc.updatePlan(String(req.params.planId), b, actorOf(req))); });
  router.get('/payments', ...staff, async (req, res, next) => { const q = parse(paymentListQuerySchema, req.query, res); if (!q) return; await send(res, next, 200, () => svc.listPayments(q)); });
  router.get('/payments/:paymentId', ...staff, async (req, res, next) => { await send(res, next, 200, () => svc.getPaymentDetail(String(req.params.paymentId))); });
  router.post('/payments/:paymentId/refund-review', ...staff, async (req, res, next) => { await send(res, next, 200, () => svc.requestRefundReview(String(req.params.paymentId), actorOf(req))); });

  // Complaints
  router.get('/complaints', ...staff, async (req, res, next) => { const q = parse(complaintListQuerySchema, req.query, res); if (!q) return; await send(res, next, 200, () => svc.listComplaints(q)); });
  router.post('/complaints/:complaintId/resolve', ...staff, async (req, res, next) => { const b = parse(complaintResolveSchema, req.body, res); if (!b) return; await send(res, next, 200, () => svc.resolveComplaint(String(req.params.complaintId), b, actorOf(req))); });

  // Resources / content / notifications
  router.get('/resources', ...staff, async (_req, res, next) => { await send(res, next, 200, () => svc.listResources()); });
  router.post('/resources', ...staff, async (req, res, next) => { const b = parse(resourceSchema, req.body, res); if (!b) return; await send(res, next, 201, () => svc.createResource(b, actorOf(req))); });
  router.patch('/resources/:resourceId', ...staff, async (req, res, next) => { const b = parse(resourceSchema.partial(), req.body, res); if (!b) return; await send(res, next, 200, () => svc.updateResource(String(req.params.resourceId), b, actorOf(req))); });
  router.get('/content', ...staff, async (_req, res, next) => { await send(res, next, 200, () => svc.listContents()); });
  router.post('/content', ...staff, async (req, res, next) => { const b = parse(contentSchema, req.body, res); if (!b) return; await send(res, next, 201, () => svc.createContent(b, actorOf(req))); });
  router.patch('/content/:contentId', ...staff, async (req, res, next) => { const b = parse(contentSchema.partial(), req.body, res); if (!b) return; await send(res, next, 200, () => svc.updateContent(String(req.params.contentId), b, actorOf(req))); });
  router.get('/notifications', ...staff, async (_req, res, next) => { await send(res, next, 200, () => svc.listNotifications()); });
  router.post('/notifications', ...staff, async (req, res, next) => { const b = parse(notificationSchema, req.body, res); if (!b) return; await send(res, next, 201, () => svc.createNotification(b, actorOf(req))); });
  router.patch('/notifications/:notificationId', ...staff, async (req, res, next) => { const b = parse(notificationSchema.partial(), req.body, res); if (!b) return; await send(res, next, 200, () => svc.updateNotification(String(req.params.notificationId), b, actorOf(req))); });

  // Reports & audit
  router.get('/reports/summary', ...staff, async (_req, res, next) => { await send(res, next, 200, () => svc.reportsSummary()); });
  router.get('/audit-logs', ...staff, async (req, res, next) => { const q = parse(auditListQuerySchema, req.query, res); if (!q) return; await send(res, next, 200, () => svc.listAudit(q)); });

  // Upload policy check (metadata only; binary storage provider configured at deployment)
  router.post('/uploads/validate', ...staff, (req: Request, res: Response) => {
    const { data, message } = parseInput(uploadValidateSchema, req.body);
    if (!data) { res.status(400).json(fail(message as string)); return; }
    const result = validateUpload(data);
    res.status(result.valid ? 200 : 422).json(ok(result));
  });

  return router;
}
