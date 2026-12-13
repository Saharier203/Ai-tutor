import { Router } from 'express';
import { AppConfig } from '../../config/env';
import { createRateLimit } from '../../middleware/rateLimit';
import { createAuthHandlers } from './auth.controller';

const WINDOW_MS = 15 * 60 * 1000;
const REGISTER_LIMIT = 5;
const LOGIN_LIMIT = 10;

// Created at module scope so tests can call `resetKey` between cases —
// Express router instances are mounted once per app, so per-app limiters
// could not be reset without rebuilding the whole app.
export const registerLimiter = createRateLimit({ windowMs: WINDOW_MS, limit: REGISTER_LIMIT });
export const loginLimiter = createRateLimit({ windowMs: WINDOW_MS, limit: LOGIN_LIMIT });

export function createAuthRouter(config: AppConfig): Router {
  const router = Router();
  const handlers = createAuthHandlers(config);

  router.post('/register', registerLimiter, handlers.handleRegister);
  router.post('/login', loginLimiter, handlers.handleLogin);

  return router;
}
