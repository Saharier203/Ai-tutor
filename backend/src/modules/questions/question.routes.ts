import { RequestHandler, Router } from 'express';
import { AppConfig } from '../../config/env';
import { requireAuth, requireRole } from '../../middleware/auth';
import { questionHandlers as h } from './question.controller';

/** All question-bank endpoints are staff/admin only (students: 401/403). */
export function createQuestionRouter(config: AppConfig): Router {
  const router = Router();
  const staff: RequestHandler[] = [requireAuth(config), requireRole('staff', 'admin')];

  router.post('/', ...staff, h.create);
  router.get('/', ...staff, h.list);
  router.post('/import', ...staff, h.bulkImport);
  router.get('/:questionId', ...staff, h.get);
  router.patch('/:questionId', ...staff, h.update);
  router.patch('/:questionId/rubric', ...staff, h.updateRubric);
  router.post('/:questionId/status/:status', ...staff, h.setStatus);
  router.post('/:questionId/duplicate', ...staff, h.duplicate);
  router.post('/:questionId/archive', ...staff, h.archive);
  return router;
}
