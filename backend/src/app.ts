import cors, { CorsOptions } from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import { AppConfig } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { createAdminRouter } from './modules/admin/admin.routes';
import { createComplaintRouter } from './modules/complaints/complaint.routes';
import { createAiRouter } from './modules/ai/ai.routes';
import { createAuthRouter } from './modules/auth/auth.routes';
import { createCurriculumRouter } from './modules/curriculum/curriculum.routes';
import { createExamRouter } from './modules/exams/exam.routes';
import { createGradingRouter } from './modules/grading/grading.routes';
import { createHealthRouter } from './modules/health/health.routes';
import { createQuestionRouter } from './modules/questions/question.routes';
import { createUsersRouter } from './modules/users/users.routes';

const JSON_BODY_LIMIT = '100kb';
const API_PREFIX = '/api/v1';

/**
 * Build CORS options that validate the request Origin against an explicit
 * allowlist. Never uses a wildcard. The `cors` middleware reflects the origin
 * value returned by this callback, so the emitted `Access-Control-Allow-Origin`
 * header is always a single, exact origin (a comma-separated list is invalid
 * and rejected by browsers). Unapproved origins receive no CORS grant.
 */
function createCorsOptions(allowedOrigins: readonly string[]): CorsOptions {
  return {
    origin(origin, callback) {
      // Non-browser clients (server-to-server, health checks) send no Origin
      // header and need no CORS grant; skip reflection for them.
      if (origin === undefined) {
        callback(null, false);
        return;
      }
      callback(null, allowedOrigins.includes(origin) ? origin : false);
    },
  };
}

export function createApp(config: AppConfig): Express {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors(createCorsOptions(config.corsOrigin)));
  app.use(express.json({ limit: JSON_BODY_LIMIT }));

  // trust proxy stays disabled: req.ip is the TCP peer and X-Forwarded-For is
  // ignored (backend assumed directly exposed). Enabling it behind a proxy
  // requires a narrow hop setting first — see middleware/rateLimit.ts.
  app.use(`${API_PREFIX}/health`, createHealthRouter(config));
  app.use(`${API_PREFIX}/auth`, createAuthRouter(config));
  app.use(`${API_PREFIX}/users`, createUsersRouter(config));
  app.use(`${API_PREFIX}/curriculum`, createCurriculumRouter(config));
  // Admin panel APIs (Stage C): all staff/admin-only via requireAuth + requireRole.
  app.use(`${API_PREFIX}/admin/questions`, createQuestionRouter(config));
  app.use(`${API_PREFIX}/admin/exams`, createExamRouter(config));
  app.use(`${API_PREFIX}/admin/gradings`, createGradingRouter(config));
  app.use(`${API_PREFIX}/admin/ai`, createAiRouter(config));
  app.use(`${API_PREFIX}/admin`, createAdminRouter(config));
  app.use(`${API_PREFIX}/complaints`, createComplaintRouter(config));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
