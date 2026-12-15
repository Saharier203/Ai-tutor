import { z } from 'zod';
import { idField } from '../curriculum/curriculum.validation';
import { DIFFICULTIES, QUESTION_STATUSES, QUESTION_TYPES } from './question.model';

export const rubricPointSchema = z
  .object({
    text: z.string().trim().min(1).max(500),
    marks: z.number().min(0),
    alternative: z.string().trim().max(500).optional(),
  })
  .strict();

export const creativePartSchema = z
  .object({
    key: z.enum(['ক', 'খ', 'গ', 'ঘ']),
    text: z.string().trim().min(1).max(2000),
    marks: z.number().min(0),
    modelAnswer: z.string().trim().max(4000).optional(),
  })
  .strict();

const baseFields = {
  type: z.enum(QUESTION_TYPES),
  status: z.enum(QUESTION_STATUSES).optional(),
  classId: idField('classId'),
  curriculumVersionId: idField('curriculumVersionId'),
  subjectId: idField('subjectId'),
  chapterId: idField('chapterId').optional(),
  topicId: idField('topicId').optional(),
  text: z.string().trim().min(1, 'text must not be empty').max(5000),
  difficulty: z.enum(DIFFICULTIES).default('easy'),
  totalMarks: z.number().positive('totalMarks must be greater than 0'),
  language: z.enum(['bn', 'en']).default('bn'),
  explanation: z.string().trim().max(4000).optional(),
  options: z.array(z.string().trim().min(1).max(500)).max(10).optional(),
  correctOptions: z.array(z.number().int().min(0)).max(10).optional(),
  multipleSelect: z.boolean().optional(),
  passage: z.string().trim().max(8000).optional(),
  creativeParts: z.array(creativePartSchema).max(4).optional(),
  modelAnswer: z.string().trim().max(8000).optional(),
  rubric: z.array(rubricPointSchema).max(50).optional(),
  commonMistakes: z.string().trim().max(4000).optional(),
  evaluationInstructions: z.string().trim().max(4000).optional(),
};

export interface QuestionInputShape {
  type: (typeof QUESTION_TYPES)[number];
  totalMarks: number;
  options?: string[];
  correctOptions?: number[];
  multipleSelect?: boolean;
  creativeParts?: { key: string; text: string; marks: number }[];
  modelAnswer?: string;
  rubric?: { text: string; marks: number }[];
}

/**
 * Pure cross-field validation (unit-testable without a database).
 * Returns human-readable errors; empty array = valid.
 */
export function validateQuestionShape(input: QuestionInputShape): string[] {
  const errors: string[] = [];
  if (input.type === 'mcq') {
    const opts = (input.options ?? []).filter((o) => o.trim());
    if (opts.length < 2) errors.push('MCQ questions require at least 2 options');
    const correct = input.correctOptions ?? [];
    if (correct.length === 0) errors.push('MCQ questions require at least 1 correct option');
    if (!input.multipleSelect && correct.length > 1) errors.push('Single-select MCQ allows exactly 1 correct option');
    if (correct.some((c) => c < 0 || c >= (input.options?.length ?? 0))) errors.push('correctOptions index out of range');
  }
  if (input.type === 'written' || input.type === 'short') {
    if (!input.modelAnswer?.trim()) errors.push('Written/short questions require a model answer before AI grading can be enabled');
  }
  if (input.type === 'written') {
    const rubric = input.rubric ?? [];
    if (rubric.length === 0) errors.push('Written questions require a marking rubric before AI grading can be enabled');
    else {
      const total = rubric.reduce((a, r) => a + r.marks, 0);
      if (total !== input.totalMarks) errors.push(`Rubric marks (${total}) must equal totalMarks (${input.totalMarks})`);
    }
  }
  if (input.type === 'creative') {
    const parts = input.creativeParts ?? [];
    if (parts.length === 0) errors.push('Creative questions require subquestions (ক, খ, গ, ঘ)');
    else {
      const keys = parts.map((p) => p.key).join(',');
      if (keys !== 'ক,খ,গ,ঘ') errors.push('Creative subquestions must be exactly ক, খ, গ, ঘ in order');
      const total = parts.reduce((a, p) => a + p.marks, 0);
      if (total !== input.totalMarks) errors.push(`Creative subquestion marks (${total}) must equal totalMarks (${input.totalMarks})`);
    }
  }
  return errors;
}

export function isEligibleForAiGrading(q: { type: string; modelAnswer?: string; rubric?: { marks: number }[]; totalMarks: number }): boolean {
  if (q.type !== 'written' && q.type !== 'short') return false;
  if (!q.modelAnswer?.trim()) return false;
  if (q.type === 'written') {
    const total = (q.rubric ?? []).reduce((a, r) => a + r.marks, 0);
    return total === q.totalMarks && (q.rubric?.length ?? 0) > 0;
  }
  return true;
}

export const createQuestionSchema = z
  .object(baseFields)
  .strict()
  .superRefine((val, ctx) => {
    for (const e of validateQuestionShape(val)) ctx.addIssue({ code: 'custom', message: e, path: ['type'] });
  });

export const updateQuestionSchema = z
  .object({
    status: z.enum(QUESTION_STATUSES).optional(),
    text: z.string().trim().min(1).max(5000).optional(),
    difficulty: z.enum(DIFFICULTIES).optional(),
    totalMarks: z.number().positive().optional(),
    language: z.enum(['bn', 'en']).optional(),
    explanation: z.string().trim().max(4000).optional(),
    options: z.array(z.string().trim().min(1).max(500)).max(10).optional(),
    correctOptions: z.array(z.number().int().min(0)).max(10).optional(),
    multipleSelect: z.boolean().optional(),
    passage: z.string().trim().max(8000).optional(),
    creativeParts: z.array(creativePartSchema).max(4).optional(),
    modelAnswer: z.string().trim().max(8000).optional(),
    commonMistakes: z.string().trim().max(4000).optional(),
    evaluationInstructions: z.string().trim().max(4000).optional(),
  })
  .strict()
  .refine((o) => Object.keys(o).length > 0, { message: 'At least one field is required' });

export const rubricUpdateSchema = z
  .object({
    modelAnswer: z.string().trim().max(8000).optional(),
    rubric: z.array(rubricPointSchema).max(50),
    commonMistakes: z.string().trim().max(4000).optional(),
    evaluationInstructions: z.string().trim().max(4000).optional(),
  })
  .strict();

export const questionListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(100).optional(),
    type: z.enum(QUESTION_TYPES).optional(),
    status: z.enum(QUESTION_STATUSES).optional(),
    difficulty: z.enum(DIFFICULTIES).optional(),
    classId: idField('classId').optional(),
    subjectId: idField('subjectId').optional(),
    chapterId: idField('chapterId').optional(),
  })
  .strict();

export const bulkImportSchema = z
  .object({
    classId: idField('classId'),
    curriculumVersionId: idField('curriculumVersionId'),
    subjectId: idField('subjectId'),
    chapterId: idField('chapterId').optional(),
    topicId: idField('topicId').optional(),
    rows: z.array(z.record(z.string(), z.unknown())).min(1).max(500),
  })
  .strict();

/** Pure row validator for bulk import (CSV/JSON rows already parsed). */
export function validateImportRow(row: Record<string, unknown>): { valid: boolean; errors: string[]; data?: Record<string, unknown> } {
  const errors: string[] = [];
  const type = String(row.type ?? 'mcq');
  const text = String(row.text ?? '').trim();
  const totalMarks = Number(row.totalMarks ?? 1);
  if (!(QUESTION_TYPES as readonly string[]).includes(type)) errors.push(`Unknown type "${type}"`);
  if (!text) errors.push('Missing question text');
  if (!(totalMarks > 0)) errors.push('totalMarks must be greater than 0');
  const options = typeof row.options === 'string' ? row.options.split('|').map((s) => s.trim()).filter(Boolean) : Array.isArray(row.options) ? (row.options as string[]) : undefined;
  const correctOptions = options ? [Number(row.correctOptions ?? 0)] : undefined;
  const shapeErrors = validateQuestionShape({
    type: type as QuestionInputShape['type'],
    totalMarks,
    options,
    correctOptions,
    multipleSelect: false,
    modelAnswer: typeof row.modelAnswer === 'string' ? row.modelAnswer : undefined,
    rubric: Array.isArray(row.rubric) ? (row.rubric as { text: string; marks: number }[]) : undefined,
  });
  errors.push(...shapeErrors);
  return { valid: errors.length === 0, errors, data: errors.length === 0 ? { type, text, totalMarks, options, correctOptions } : undefined };
}

export type CreateQuestionInput = z.infer<typeof createQuestionSchema>;
export type UpdateQuestionInput = z.infer<typeof updateQuestionSchema>;
