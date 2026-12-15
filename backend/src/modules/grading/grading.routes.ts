import { RequestHandler, Router } from 'express';
import { AppConfig } from '../../config/env';
import { requireAuth, requireRole } from '../../middleware/auth';
import { createGradingHandlers } from './grading.controller';

export function createGradingRouter(config: AppConfig): Router {
  const router = Router();
  const staff: RequestHandler[] = [requireAuth(config), requireRole('staff', 'admin')];
  const h = createGradingHandlers(config);
  router.post('/', ...staff, h.create);
  router.get('/', ...staff, h.list);
  router.get('/:evaluationId', ...staff, h.get);
  router.post('/:evaluationId/run', ...staff, h.run); // also serves as retry for failed
  router.post('/:evaluationId/retry', ...staff, h.run);
  router.post('/:evaluationId/approve', ...staff, h.approve);
  router.post('/:evaluationId/manual-review', ...staff, h.manualReview);
  router.post('/:evaluationId/request-resubmission', ...staff, h.requestResubmission);
  return router;
}
