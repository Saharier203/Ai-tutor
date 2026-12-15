import { z } from 'zod';
import { idField } from '../curriculum/curriculum.validation';
import { EVALUATION_STATUSES } from './grading.model';

export const gradingListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    status: z.enum(EVALUATION_STATUSES).optional(),
    search: z.string().trim().max(100).optional(),
  })
  .strict();

export const createEvaluationSchema = z
  .object({
    studentId: idField('studentId'),
    examId: idField('examId').optional(),
    questionId: idField('questionId'),
    answerImageRef: z.string().trim().min(1).max(500).optional(),
  })
  .strict();

export const manualReviewSchema = z
  .object({
    awardedMarks: z.number().min(0),
    feedback: z.string().trim().min(1).max(4000),
  })
  .strict();

export const evaluationIdParam = idField('evaluationId');
