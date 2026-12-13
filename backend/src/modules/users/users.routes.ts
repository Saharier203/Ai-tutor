import { Router } from 'express';
import { AppConfig } from '../../config/env';
import { requireAuth } from '../../middleware/auth';
import { handleGetMe } from './users.controller';

export function createUsersRouter(config: AppConfig): Router {
  const router = Router();

  router.get('/me', requireAuth(config), handleGetMe);

  return router;
}
