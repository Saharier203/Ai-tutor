import { Router } from 'express';
import { AppConfig } from '../../config/env';
import { requireAuth } from '../../middleware/auth';
import { handleGetMe, handleUpdateMe } from './users.controller';

export function createUsersRouter(config: AppConfig): Router {
  const router = Router();
  const auth = requireAuth(config);

  router.get('/me', auth, handleGetMe);
  router.patch('/me', auth, handleUpdateMe);

  return router;
}
