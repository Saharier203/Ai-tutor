import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { fail, ok } from '../../shared/response';
import { parseInput } from '../../shared/validation';
import { AdminError, actorOf } from '../../shared/admin';
import { QUESTION_STATUSES } from './question.model';
import {
  bulkImportSchema,
  createQuestionSchema,
  questionListQuerySchema,
  rubricUpdateSchema,
  updateQuestionSchema,
} from './question.validation';
import * as svc from './question.service';

function parseOr400<T>(schema: z.ZodType<T>, input: unknown, res: Response): T | undefined {
  const { data, message } = parseInput(schema, input);
  if (data === undefined) { res.status(400).json(fail(message as string)); return undefined; }
  return data;
}

async function send<T>(res: Response, next: NextFunction, status: number, fn: () => Promise<T>): Promise<void> {
  try { res.status(status).json(ok(await fn())); }
  catch (err) {
    if (err instanceof AdminError) { res.status(err.status).json(fail(err.message)); return; }
    next(err);
  }
}

const statusParam = z.enum(QUESTION_STATUSES);

export const questionHandlers = {
  async create(req: Request, res: Response, next: NextFunction) {
    const body = parseOr400(createQuestionSchema, req.body, res); if (!body) return;
    await send(res, next, 201, () => svc.createQuestion(body, actorOf(req)));
  },
  async list(req: Request, res: Response, next: NextFunction) {
    const q = parseOr400(questionListQuerySchema, req.query, res); if (!q) return;
    await send(res, next, 200, () => svc.listQuestions(q));
  },
  async get(req: Request, res: Response, next: NextFunction) {
    await send(res, next, 200, async () => svc.toPublicQuestion(await svc.getQuestion(String(req.params.questionId))));
  },
  async update(req: Request, res: Response, next: NextFunction) {
    const body = parseOr400(updateQuestionSchema, req.body, res); if (!body) return;
    await send(res, next, 200, () => svc.updateQuestion(String(req.params.questionId), body, actorOf(req)));
  },
  async setStatus(req: Request, res: Response, next: NextFunction) {
    const status = parseOr400(statusParam, String(req.params.status), res); if (!status) return;
    await send(res, next, 200, () => svc.setQuestionStatus(String(req.params.questionId), status, actorOf(req)));
  },
  async archive(req: Request, res: Response, next: NextFunction) {
    await send(res, next, 200, () => svc.archiveQuestion(String(req.params.questionId), actorOf(req)));
  },
  async duplicate(req: Request, res: Response, next: NextFunction) {
    await send(res, next, 201, () => svc.duplicateQuestion(String(req.params.questionId), actorOf(req)));
  },
  async updateRubric(req: Request, res: Response, next: NextFunction) {
    const body = parseOr400(rubricUpdateSchema, req.body, res); if (!body) return;
    await send(res, next, 200, () => svc.updateRubric(String(req.params.questionId), body, actorOf(req)));
  },
  async bulkImport(req: Request, res: Response, next: NextFunction) {
    const body = parseOr400(bulkImportSchema, req.body, res); if (!body) return;
    await send(res, next, 201, () => svc.bulkImport(body, body.rows, actorOf(req)));
  },
};
