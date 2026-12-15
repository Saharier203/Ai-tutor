import { z } from 'zod';
import { idField } from '../curriculum/curriculum.validation';
import { QUESTION_TYPES } from '../questions/question.model';
import { validateQuestionShape } from '../questions/question.validation';

export const generateRequestSchema = z
  .object({
    // Placement is OPTIONAL for generation: the server derives class/curriculum
    // from the subject when given, and returns preview-only questions (unsaved)
    // when no subject placement is provided.
    classId: idField('classId').optional(),
    curriculumVersionId: idField('curriculumVersionId').optional(),
    subjectId: idField('subjectId').optional(),
    chapterId: idField('chapterId').optional(),
    topicId: idField('topicId').optional(),
    type: z.enum(QUESTION_TYPES),
    count: z.number().int().min(1).max(20).default(3),
    difficultyDistribution: z
      .object({ easy: z.number().min(0).max(100), medium: z.number().min(0).max(100), hard: z.number().min(0).max(100) })
      .strict()
      .optional(),
    language: z.enum(['bn', 'en']).default('bn'),
    instructions: z.string().trim().max(8000).optional(),
    sourceText: z.string().trim().max(20000).optional(),
  })
  .strict();

/** Strict schema for one AI-generated question (post-parse validation). */
export const generatedQuestionSchema = z
  .object({
    type: z.enum(QUESTION_TYPES),
    text: z.string().trim().min(1).max(5000),
    difficulty: z.enum(['easy', 'medium', 'hard']),
    totalMarks: z.number().positive(),
    options: z.array(z.string().trim().min(1)).max(10).optional(),
    correctOptions: z.array(z.number().int().min(0)).max(10).optional(),
    multipleSelect: z.boolean().optional(),
    explanation: z.string().trim().max(4000).optional(),
    modelAnswer: z.string().trim().max(8000).optional(),
    rubric: z.array(z.object({ text: z.string().trim().min(1), marks: z.number().min(0), alternative: z.string().optional() }).strict()).max(50).optional(),
    creativeParts: z.array(z.object({ key: z.enum(['ক', 'খ', 'গ', 'ঘ']), text: z.string().min(1), marks: z.number().min(0), modelAnswer: z.string().optional() }).strict()).max(4).optional(),
    passage: z.string().trim().max(8000).optional(),
  })
  .strict();

export const generatedQuestionsSchema = z.object({ questions: z.array(generatedQuestionSchema).min(1).max(20) }).strict();

export function validateGeneratedQuestion(q: z.infer<typeof generatedQuestionSchema>): string[] {
  return validateQuestionShape({
    type: q.type,
    totalMarks: q.totalMarks,
    options: q.options,
    correctOptions: q.correctOptions,
    multipleSelect: q.multipleSelect,
    creativeParts: q.creativeParts,
    modelAnswer: q.modelAnswer,
    rubric: q.rubric,
  });
}

/**
 * Strict schema for Claude grading output (Part 16.7).
 * `awarded_marks` bounds are checked against maxMarks by validateGradingOutput.
 */
export const gradingOutputSchema = z
  .object({
    question_id: z.string().min(1),
    awarded_marks: z.number().min(0),
    max_marks: z.number().positive(),
    detected_answer: z.string(),
    mistakes: z.array(z.string()).max(50),
    explanation: z.string().max(8000),
    suggested_answer: z.string().max(8000),
    confidence: z.number().min(0).max(1),
    needs_review: z.boolean(),
  })
  .strict();

export type GradingOutput = z.infer<typeof gradingOutputSchema>;

export const LOW_CONFIDENCE_THRESHOLD = 0.7;

export function validateGradingOutput(output: GradingOutput): { errors: string[]; needsReview: boolean } {
  const errors: string[] = [];
  if (output.awarded_marks < 0) errors.push('awarded_marks cannot be negative');
  if (output.awarded_marks > output.max_marks) errors.push('awarded_marks cannot exceed max_marks');
  const unreadable = /unreadable|illegible|not legible/i.test(output.detected_answer);
  const needsReview = output.needs_review || output.confidence < LOW_CONFIDENCE_THRESHOLD || unreadable;
  if (unreadable && output.awarded_marks > 0) errors.push('Unreadable answers must be flagged for review, not guessed');
  return { errors, needsReview };
}

export const gradeRequestSchema = z
  .object({
    questionId: idField('questionId'),
    evaluationId: idField('evaluationId').optional(),
    // Secure reference only (storage key / signed ref) — raw binaries stay in private storage.
    answerImageRef: z.string().trim().min(1).max(500).optional(),
    detectedAnswerText: z.string().trim().max(20000).optional(),
  })
  .strict()
  .refine((v) => Boolean(v.answerImageRef || v.detectedAnswerText), { message: 'answerImageRef or detectedAnswerText is required' });

export const aiUsageQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    feature: z.enum(['generation', 'grading']).optional(),
    from: z.string().datetime().optional(),
    to: z.string().datetime().optional(),
  })
  .strict();
