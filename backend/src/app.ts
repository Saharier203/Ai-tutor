import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import { AppConfig } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { createAuthRouter } from './modules/auth/auth.routes';
import { createCurriculumRouter } from './modules/curriculum/curriculum.routes';
import { createHealthRouter } from './modules/health/health.routes';
import { createUsersRouter } from './modules/users/users.routes';

const JSON_BODY_LIMIT = '100kb';
const API_PREFIX = '/api/v1';

export function createApp(config: AppConfig): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json({ limit: JSON_BODY_LIMIT }));

  // trust proxy stays disabled: req.ip is the TCP peer and X-Forwarded-For is
  // ignored (backend assumed directly exposed). Enabling it behind a proxy
  // requires a narrow hop setting first — see middleware/rateLimit.ts.
  app.use(`${API_PREFIX}/health`, createHealthRouter(config));
  app.use(`${API_PREFIX}/auth`, createAuthRouter(config));
  app.use(`${API_PREFIX}/users`, createUsersRouter(config));
  app.use(`${API_PREFIX}/curriculum`, createCurriculumRouter(config));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
