import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import type { AppConfig } from '../../config/env';
import { fail, ok } from '../../shared/response';
import { parseInput } from '../../shared/validation';
import { AdminError, actorOf } from '../../shared/admin';
import { createEvaluationSchema, gradingListQuerySchema, manualReviewSchema } from './grading.validation';
import * as svc from './grading.service';

function parseOr400<T>(schema: z.ZodType<T>, input: unknown, res: Response): T | undefined {
  const { data, message } = parseInput(schema, input);
  if (data === undefined) { res.status(400).json(fail(message as string)); return undefined; }
  return data;
}
async function send<T>(res: Response, next: NextFunction, status: number, fn: () => Promise<T>) {
  try { res.status(status).json(ok(await fn())); }
  catch (err) { if (err instanceof AdminError) { res.status(err.status).json(fail(err.message)); return; } next(err); }
}

export function createGradingHandlers(config: AppConfig) {
  return {
    async create(req: Request, res: Response, next: NextFunction) {
      const b = parseOr400(createEvaluationSchema, req.body, res); if (!b) return;
      await send(res, next, 201, () => svc.createEvaluation(b, actorOf(req)));
    },
    async list(req: Request, res: Response, next: NextFunction) {
      const q = parseOr400(gradingListQuerySchema, req.query, res); if (!q) return;
      await send(res, next, 200, () => svc.listEvaluations(q));
    },
    async get(req: Request, res: Response, next: NextFunction) {
      await send(res, next, 200, () => svc.getEvaluation(String(req.params.evaluationId)));
    },
    async run(req: Request, res: Response, next: NextFunction) {
      await send(res, next, 200, () => svc.runGrading(String(req.params.evaluationId), config, actorOf(req)));
    },
    async approve(req: Request, res: Response, next: NextFunction) {
      await send(res, next, 200, () => svc.approveEvaluation(String(req.params.evaluationId), actorOf(req)));
    },
    async manualReview(req: Request, res: Response, next: NextFunction) {
      const b = parseOr400(manualReviewSchema, req.body, res); if (!b) return;
      await send(res, next, 200, () => svc.submitManualReview(String(req.params.evaluationId), b, actorOf(req)));
    },
    async requestResubmission(req: Request, res: Response, next: NextFunction) {
      await send(res, next, 200, () => svc.requestResubmission(String(req.params.evaluationId), actorOf(req)));
    },
  };
}
