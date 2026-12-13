import { Request, Response, Router } from 'express';
import mongoose from 'mongoose';
import { AppConfig } from '../../config/env';
import { ok } from '../../shared/response';

const DATABASE_STATES: Record<number, string> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export function getDatabaseState(readyState: number): string {
  return DATABASE_STATES[readyState] ?? 'unknown';
}

export function createHealthRouter(config: AppConfig): Router {
  const router = Router();

  router.get('/', (_req: Request, res: Response) => {
    res.status(200).json(
      ok({
        status: 'ok',
        uptime: process.uptime(),
        environment: config.nodeEnv,
        database: getDatabaseState(mongoose.connection.readyState),
      })
    );
  });

  return router;
}
