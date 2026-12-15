import { RequestHandler, Router } from 'express';
import { AppConfig } from '../../config/env';
import { requireAuth, requireRole } from '../../middleware/auth';
import { examHandlers as h } from './exam.controller';

export function createExamRouter(config: AppConfig): Router {
  const router = Router();
  const staff: RequestHandler[] = [requireAuth(config), requireRole('staff', 'admin')];
  router.post('/', ...staff, h.create);
  router.get('/', ...staff, h.list);
  router.get('/:examId/preview', ...staff, h.get);
  router.get('/:examId', ...staff, h.get);
  router.patch('/:examId', ...staff, h.update);
  router.post('/:examId/status/:status', ...staff, h.setStatus);
  return router;
}
