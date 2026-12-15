import { NextFunction, Request, Response, Router } from 'express';
import { z } from 'zod';
import { AppConfig } from '../../config/env';
import { requireAuth } from '../../middleware/auth';
import { fail, ok } from '../../shared/response';
import { parseInput } from '../../shared/validation';
import { idField } from '../curriculum/curriculum.validation';
import { Evaluation } from '../grading/grading.model';
import { Complaint } from './complaint.model';

const createComplaintSchema = z
  .object({
    evaluationId: idField('evaluationId').optional(),
    examId: idField('examId').optional(),
    questionId: idField('questionId').optional(),
    reason: z.string().trim().min(1).max(4000),
  })
  .strict();

/** Student-facing complaint creation: the student is always the authenticated user. */
export function createComplaintRouter(config: AppConfig): Router {
  const router = Router();
  const auth = requireAuth(config);

  router.post('/', auth, async (req: Request, res: Response, next: NextFunction) => {
    const { data, message } = parseInput(createComplaintSchema, req.body);
    if (!data) { res.status(400).json(fail(message as string)); return; }
    try {
      let aiMarks = 0;
      if (data.evaluationId) {
        const ev = await Evaluation.findOne({ _id: data.evaluationId, student: req.user?.id });
        if (!ev) { res.status(404).json(fail('Evaluation not found for this student')); return; }
        aiMarks = ev.aiResult?.awardedMarks ?? 0;
      }
      const doc = await Complaint.create({
        student: req.user?.id,
        evaluation: data.evaluationId ?? null,
        exam: data.examId ?? null,
        question: data.questionId ?? null,
        aiMarks,
        reason: data.reason,
        status: 'open',
        history: [{ note: 'Submitted by student', actor: req.user?.id, at: new Date() }],
      });
      res.status(201).json(ok({ id: String(doc._id), status: doc.status, aiMarks: doc.aiMarks, createdAt: doc.createdAt }));
    } catch (err) { next(err); }
  });

  router.get('/mine', auth, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const docs = await Complaint.find({ student: req.user?.id }).sort({ createdAt: -1 }).lean();
      res.status(200).json(ok(docs.map((c) => ({
        id: String(c._id), aiMarks: c.aiMarks, reason: c.reason, status: c.status,
        correctedMarks: c.correctedMarks ?? null, createdAt: c.createdAt,
      }))));
    } catch (err) { next(err); }
  });

  return router;
}
