import { z } from 'zod';
import { idField } from '../curriculum/curriculum.validation';
import { EXAM_STATUSES } from './exam.model';
import { QUESTION_TYPES } from '../questions/question.model';

export const difficultyDistributionSchema = z
  .object({
    easy: z.number().min(0).max(100),
    medium: z.number().min(0).max(100),
    hard: z.number().min(0).max(100),
  })
  .strict()
  .refine((v) => v.easy + v.medium + v.hard === 100, { message: 'Difficulty distribution percentages must total 100' });

const examFields = {
  title: z.string().trim().min(1).max(300),
  description: z.string().trim().max(4000).optional(),
  status: z.enum(EXAM_STATUSES).optional(),
  classId: idField('classId'),
  curriculumVersionId: idField('curriculumVersionId'),
  subjectId: idField('subjectId'),
  chapterIds: z.array(idField('chapterId')).max(50).default([]),
  topicIds: z.array(idField('topicId')).max(100).default([]),
  questionTypes: z.array(z.enum(QUESTION_TYPES)).default([]),
  questionIds: z.array(idField('questionId')).max(500).default([]),
  autoSelect: z.boolean().default(false),
  difficultyDistribution: difficultyDistributionSchema.default({ easy: 40, medium: 40, hard: 20 }),
  totalMarks: z.number().min(0),
  durationMinutes: z.number().int().min(1).max(1440),
  questionCount: z.number().int().min(0),
  startAt: z.string().datetime().optional(),
  endAt: z.string().datetime().optional(),
  attemptLimit: z.number().int().min(1).default(1),
  randomizeQuestions: z.boolean().default(true),
  randomizeOptions: z.boolean().default(true),
  showExplanations: z.boolean().default(true),
};

export const createExamSchema = z.object(examFields).strict();
export const updateExamSchema = z
  .object({ ...examFields, title: examFields.title.optional(), totalMarks: examFields.totalMarks.optional() })
  .strict()
  .refine((o) => Object.keys(o).length > 0, { message: 'At least one field is required' });

export const examListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(100).optional(),
    status: z.enum(EXAM_STATUSES).optional(),
    subjectId: idField('subjectId').optional(),
  })
  .strict();

/** Pure rule: a published exam may only contain approved/published questions. */
export function findUnapprovedQuestionIds(questionIds: string[], statusById: ReadonlyMap<string, string>): string[] {
  return questionIds.filter((id) => {
    const s = statusById.get(id);
    return s !== 'approved' && s !== 'published';
  });
}

export const EXAM_TRANSITIONS: Record<string, string[]> = {
  draft: ['published', 'scheduled', 'closed', 'archived'],
  scheduled: ['published', 'closed', 'archived', 'draft'],
  published: ['closed', 'archived'],
  closed: ['archived'],
  archived: [],
};

export type CreateExamInput = z.infer<typeof createExamSchema>;
