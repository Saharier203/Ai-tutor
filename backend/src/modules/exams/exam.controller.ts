import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { fail, ok } from '../../shared/response';
import { parseInput } from '../../shared/validation';
import { AdminError, actorOf } from '../../shared/admin';
import { EXAM_STATUSES } from './exam.model';
import { createExamSchema, examListQuerySchema, updateExamSchema } from './exam.validation';
import * as svc from './exam.service';

function parseOr400<T>(schema: z.ZodType<T>, input: unknown, res: Response): T | undefined {
  const { data, message } = parseInput(schema, input);
  if (data === undefined) { res.status(400).json(fail(message as string)); return undefined; }
  return data;
}
async function send<T>(res: Response, next: NextFunction, status: number, fn: () => Promise<T>) {
  try { res.status(status).json(ok(await fn())); }
  catch (err) { if (err instanceof AdminError) { res.status(err.status).json(fail(err.message)); return; } next(err); }
}

export const examHandlers = {
  async create(req: Request, res: Response, next: NextFunction) {
    const b = parseOr400(createExamSchema, req.body, res); if (!b) return;
    await send(res, next, 201, () => svc.createExam(b, actorOf(req)));
  },
  async list(req: Request, res: Response, next: NextFunction) {
    const q = parseOr400(examListQuerySchema, req.query, res); if (!q) return;
    await send(res, next, 200, () => svc.listExams(q));
  },
  async get(req: Request, res: Response, next: NextFunction) {
    await send(res, next, 200, () => svc.getExam(String(req.params.examId)));
  },
  async update(req: Request, res: Response, next: NextFunction) {
    const b = parseOr400(updateExamSchema, req.body, res); if (!b) return;
    await send(res, next, 200, () => svc.updateExam(String(req.params.examId), b, actorOf(req)));
  },
  async setStatus(req: Request, res: Response, next: NextFunction) {
    const s = parseOr400(z.enum(EXAM_STATUSES), String(req.params.status), res); if (!s) return;
    await send(res, next, 200, () => svc.setExamStatus(String(req.params.examId), s, actorOf(req)));
  },
};
