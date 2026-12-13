import { RequestHandler, Router } from 'express';
import { AppConfig } from '../../config/env';
import { requireAuth, requireRole } from '../../middleware/auth';
import { curriculumHandlers as handlers } from './curriculum.controller';

/**
 * Phase 3.1.2: `includeInactive=true` on a list endpoint is staff/admin-only.
 * The gate runs *before* controller validation, and it matches the validator
 * exactly (only the literal string "true" enables the flag — any other value
 * fails Zod with 400 and can never reach the inactive branch). A caller who
 * passes "true" without staff/admin credentials gets 401/403 before any query
 * is parsed; default/absent/false stays fully public and active-only.
 */
function includeInactiveGate(config: AppConfig): RequestHandler {
  const checkAuth = requireAuth(config);
  const checkRole = requireRole('staff', 'admin');
  return (req, res, next) => {
    if (req.query.includeInactive !== 'true') {
      next();
      return;
    }
    checkAuth(req, res, (err?: unknown) => {
      if (err) {
        next(err);
        return;
      }
      // Reaching here without error means requireAuth attached req.user
      // (it sends its own 401 and never calls next in the failure cases).
      checkRole(req, res, next);
    });
  };
}

export function createCurriculumRouter(config: AppConfig): Router {
  const router = Router();
  const staffOnly: RequestHandler[] = [requireAuth(config), requireRole('staff', 'admin')];
  const inactiveAllowed = includeInactiveGate(config);

  // Reads: public, active-only by default; `includeInactive=true` is gated
  // staff/admin-only (see API_CONTRACTS Phase 3.1 / Phase 3.1.2).
  router.get('/classes', inactiveAllowed, handlers.handleListClasses);
  router.get('/classes/:classId/curriculum-versions', inactiveAllowed, handlers.handleListCurriculumVersions);
  router.get('/subjects', inactiveAllowed, handlers.handleListSubjects);
  router.get('/subjects/:subjectId/chapters', inactiveAllowed, handlers.handleListChapters);
  router.get('/chapters/:chapterId/topics', inactiveAllowed, handlers.handleListTopics);

  // Writes: staff/admin only. No DELETE anywhere — deactivation is PATCH isActive.
  router.post('/classes', ...staffOnly, handlers.handleCreateClass);
  router.patch('/classes/:classId', ...staffOnly, handlers.handleUpdateClass);
  router.post('/curriculum-versions', ...staffOnly, handlers.handleCreateCurriculumVersion);
  router.patch(
    '/curriculum-versions/:curriculumVersionId',
    ...staffOnly,
    handlers.handleUpdateCurriculumVersion
  );
  router.post('/subjects', ...staffOnly, handlers.handleCreateSubject);
  router.patch('/subjects/:subjectId', ...staffOnly, handlers.handleUpdateSubject);
  router.post('/chapters', ...staffOnly, handlers.handleCreateChapter);
  router.patch('/chapters/:chapterId', ...staffOnly, handlers.handleUpdateChapter);
  router.post('/topics', ...staffOnly, handlers.handleCreateTopic);
  router.patch('/topics/:topicId', ...staffOnly, handlers.handleUpdateTopic);

  return router;
}
