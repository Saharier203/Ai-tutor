import { NextFunction, Request, Response, RequestHandler, Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import type { AppConfig } from '../../config/env';
import { requireAuth, requireRole } from '../../middleware/auth';
import { fail, ok } from '../../shared/response';
import { parseInput } from '../../shared/validation';
import { AdminError, actorOf, paginate } from '../../shared/admin';
import { Question } from '../questions/question.model';
import { Subject } from '../curriculum/subject.model';
import { CurriculumVersion } from '../curriculum/curriculum-version.model';
import { isEligibleForAiGrading } from '../questions/question.validation';
import { AiUsage } from './aiUsage.model';
import { generateRequestSchema, gradeRequestSchema, aiUsageQuerySchema } from './ai.validation';
import { generateQuestionsWithAi, gradeWrittenAnswerWithAi } from './ai.service';

export function createAiRouter(config: AppConfig): Router {
  const router = Router();
  const staff: RequestHandler[] = [requireAuth(config), requireRole('staff', 'admin')];
  // Expensive operations: strict rate limit (per IP; deployments behind a proxy must handle trust-proxy correctly).
  const aiLimiter = rateLimit({ windowMs: 60_000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { success: false, error: { message: 'AI rate limit exceeded' } } });

  router.post('/generate', ...staff, aiLimiter, async (req: Request, res: Response, next: NextFunction) => {
    const { data, message } = parseInput(generateRequestSchema, req.body);
    if (!data) { res.status(400).json(fail(message as string)); return; }
    try {
      // Placement is optional: derive class + curriculum from the subject when
      // they were not sent explicitly, and validate any explicit values match.
      let effectiveClassId = data.classId;
      let effectiveCurriculumId = data.curriculumVersionId;
      if (data.subjectId) {
        const subject = await Subject.findById(data.subjectId).select('curriculumVersion');
        if (!subject) { res.status(404).json(fail('Subject not found')); return; }
        const derivedCurriculumId = String(subject.curriculumVersion);
        if (effectiveCurriculumId && effectiveCurriculumId !== derivedCurriculumId) {
          res.status(422).json(fail('Selected curriculum version does not match the subject'));
          return;
        }
        effectiveCurriculumId = derivedCurriculumId;
        const version = await CurriculumVersion.findById(derivedCurriculumId).select('class');
        if (version) {
          if (effectiveClassId && effectiveClassId !== String(version.class)) {
            res.status(422).json(fail('Selected class does not match the subject'));
            return;
          }
          effectiveClassId = String(version.class);
        }
      }
      const canSaveToBank = Boolean(effectiveClassId && effectiveCurriculumId && data.subjectId);
      const result = await generateQuestionsWithAi(config, data, actorOf(req));
      // Save generated questions as pending approval — never auto-publish.
      // Without full placement, questions are returned for preview only (not saved).
      const saved: string[] = [];
      if (canSaveToBank) {
        for (const q of result.questions) {
          const doc = await Question.create({
            ...(q as Record<string, unknown>),
            status: 'pending', source: 'ai',
            classRef: effectiveClassId, curriculumVersion: effectiveCurriculumId, subject: data.subjectId,
            chapter: data.chapterId ?? null, topic: data.topicId ?? null,
            language: data.language, createdBy: actorOf(req).actorId,
          });
          saved.push(String(doc._id));
        }
      }
      res.status(201).json(ok({ questions: result.questions, rejected: result.rejected, savedQuestionIds: saved, placementSaved: canSaveToBank, model: result.model, inputTokens: result.inputTokens, outputTokens: result.outputTokens, latencyMs: result.latencyMs }));
    } catch (err) {
      if (err instanceof AdminError) { res.status(err.status).json(fail(err.message)); return; }
      next(err);
    }
  });

  router.post('/grade', ...staff, aiLimiter, async (req: Request, res: Response, next: NextFunction) => {
    const { data, message } = parseInput(gradeRequestSchema, req.body);
    if (!data) { res.status(400).json(fail(message as string)); return; }
    try {
      const question = await Question.findById(data.questionId);
      if (!question) { res.status(404).json(fail('Question not found')); return; }
      if (!isEligibleForAiGrading({ type: question.type, modelAnswer: question.modelAnswer, rubric: question.rubric, totalMarks: question.totalMarks })) {
        res.status(422).json(fail('Question is not eligible for AI grading: model answer and rubric are required first'));
        return;
      }
      const result = await gradeWrittenAnswerWithAi(config, {
        questionId: String(question._id), questionText: question.text, modelAnswer: question.modelAnswer ?? '',
        rubric: (question.rubric ?? []).map((r: { text: string; marks: number; alternative?: string }) => ({ text: r.text, marks: r.marks, alternative: r.alternative })),
        maxMarks: question.totalMarks, answerImageRef: data.answerImageRef, detectedAnswerText: data.detectedAnswerText,
      }, actorOf(req), data.evaluationId);
      res.status(200).json(ok(result));
    } catch (err) {
      if (err instanceof AdminError) { res.status(err.status).json(fail(err.message)); return; }
      next(err);
    }
  });

  router.get('/usage', ...staff, async (req: Request, res: Response, next: NextFunction) => {
    const { data, message } = parseInput(aiUsageQuerySchema, req.query);
    if (!data) { res.status(400).json(fail(message as string)); return; }
    try {
      const filter: Record<string, unknown> = {};
      if (data.feature) filter.feature = data.feature;
      if (data.from || data.to) {
        filter.createdAt = {};
        if (data.from) (filter.createdAt as Record<string, Date>).$gte = new Date(data.from);
        if (data.to) (filter.createdAt as Record<string, Date>).$lte = new Date(data.to);
      }
      const docs = await AiUsage.find(filter).sort({ createdAt: -1 }).lean();
      const items = docs.map((d) => ({
        id: String(d._id), feature: d.feature, model: d.model, inputTokens: d.inputTokens, outputTokens: d.outputTokens,
        estimatedCostUsd: d.estimatedCostUsd, latencyMs: d.latencyMs, status: d.status, errorCategory: d.errorCategory,
        relatedQuestionId: d.relatedQuestionId, evaluationId: d.evaluationId, createdAt: d.createdAt,
      }));
      res.status(200).json(ok(paginate(items, data.page, data.limit)));
    } catch (err) { next(err); }
  });

  return router;
}
