import { describe, expect, it } from 'vitest';
import { validateQuestionShape, validateImportRow, isEligibleForAiGrading } from '../src/modules/questions/question.validation';
import { assertStatusTransition } from '../src/modules/questions/question.service';
import { findUnapprovedQuestionIds } from '../src/modules/exams/exam.validation';
import { validateGradingOutput, gradingOutputSchema } from '../src/modules/ai/ai.validation';
import { canTransitionEvaluation } from '../src/modules/grading/grading.model';
import { validateUpload } from '../src/modules/admin/admin.validation';
import { validateEnv } from '../src/config/env';

const SECRET = 'test-secret-that-is-at-least-32-characters-long';

describe('question shape validation', () => {
  it('rejects MCQ without 2 options or a correct answer', () => {
    expect(validateQuestionShape({ type: 'mcq', totalMarks: 1, options: ['a'], correctOptions: [0] }).length).toBeGreaterThan(0);
    expect(validateQuestionShape({ type: 'mcq', totalMarks: 1, options: ['a', 'b'], correctOptions: [1] })).toEqual([]);
  });
  it('rejects single-select MCQ with 2 correct options', () => {
    expect(validateQuestionShape({ type: 'mcq', totalMarks: 1, options: ['a', 'b', 'c'], correctOptions: [0, 1] }).join()).toMatch(/Single-select/);
  });
  it('requires model answer + rubric totalling max marks for written', () => {
    expect(validateQuestionShape({ type: 'written', totalMarks: 5 }).length).toBeGreaterThan(0);
    expect(validateQuestionShape({ type: 'written', totalMarks: 5, modelAnswer: 'x', rubric: [{ text: 'a', marks: 3 }] }).join()).toMatch(/Rubric marks/);
    expect(validateQuestionShape({ type: 'written', totalMarks: 5, modelAnswer: 'x', rubric: [{ text: 'a', marks: 5 }] })).toEqual([]);
  });
  it('requires creative subquestions ক-ঘ totalling max marks', () => {
    const parts = [
      { key: 'ক', text: 'a', marks: 1 }, { key: 'খ', text: 'b', marks: 2 },
      { key: 'গ', text: 'c', marks: 3 }, { key: 'ঘ', text: 'd', marks: 4 },
    ];
    expect(validateQuestionShape({ type: 'creative', totalMarks: 10, creativeParts: parts })).toEqual([]);
    expect(validateQuestionShape({ type: 'creative', totalMarks: 9, creativeParts: parts }).length).toBeGreaterThan(0);
  });
  it('AI grading eligibility requires model answer and matching rubric', () => {
    expect(isEligibleForAiGrading({ type: 'written', totalMarks: 5 })).toBe(false);
    expect(isEligibleForAiGrading({ type: 'written', totalMarks: 5, modelAnswer: 'x', rubric: [{ marks: 5 }] })).toBe(true);
    expect(isEligibleForAiGrading({ type: 'mcq', totalMarks: 1 })).toBe(false);
  });
});

describe('question status transitions', () => {
  it('allows draft→pending→approved→published but not draft→published', () => {
    expect(() => assertStatusTransition('draft', 'pending')).not.toThrow();
    expect(() => assertStatusTransition('pending', 'approved')).not.toThrow();
    expect(() => assertStatusTransition('draft', 'published')).toThrow(/Invalid/);
    expect(() => assertStatusTransition('published', 'draft')).toThrow(/Invalid/);
  });
});

describe('bulk import row validation', () => {
  it('accepts a valid MCQ row and rejects malformed rows', () => {
    expect(validateImportRow({ type: 'mcq', text: '2+2?', totalMarks: 1, options: '3|4|5', correctOptions: 1 }).valid).toBe(true);
    expect(validateImportRow({ type: 'mcq', text: '', totalMarks: 0 }).valid).toBe(false);
    expect(validateImportRow({ type: 'nope', text: 'x', totalMarks: 1 }).valid).toBe(false);
  });
});

describe('published exam question eligibility', () => {
  it('flags draft/pending/missing questions', () => {
    const map = new Map([['a', 'published'], ['b', 'approved'], ['c', 'draft']]);
    expect(findUnapprovedQuestionIds(['a', 'b'], map)).toEqual([]);
    expect(findUnapprovedQuestionIds(['a', 'c', 'missing'], map)).toEqual(['c', 'missing']);
  });
});

describe('AI grading output validation', () => {
  const base = {
    question_id: 'q1', awarded_marks: 4, max_marks: 5, detected_answer: 'answer',
    mistakes: [], explanation: 'ok', suggested_answer: 'model', confidence: 0.9, needs_review: false,
  };
  it('accepts in-bounds output without review', () => {
    expect(validateGradingOutput(base)).toEqual({ errors: [], needsReview: false });
  });
  it('rejects marks above maximum', () => {
    expect(validateGradingOutput({ ...base, awarded_marks: 6 }).errors.join()).toMatch(/exceed/);
  });
  it('routes low-confidence and unreadable answers to review', () => {
    expect(validateGradingOutput({ ...base, confidence: 0.4 }).needsReview).toBe(true);
    expect(validateGradingOutput({ ...base, detected_answer: 'unreadable scribble', awarded_marks: 0 }).needsReview).toBe(true);
    const guessed = validateGradingOutput({ ...base, detected_answer: 'unreadable', awarded_marks: 3 });
    expect(guessed.errors.length).toBeGreaterThan(0);
  });
  it('schema rejects out-of-range confidence', () => {
    expect(gradingOutputSchema.safeParse({ ...base, confidence: 1.5 }).success).toBe(false);
  });
});

describe('evaluation state machine', () => {
  it('blocks invalid transitions and duplicate completion paths', () => {
    expect(canTransitionEvaluation('queued', 'processing')).toBe(true);
    expect(canTransitionEvaluation('queued', 'completed')).toBe(false);
    expect(canTransitionEvaluation('completed', 'needs_review')).toBe(true);
    expect(canTransitionEvaluation('needs_resubmission', 'queued')).toBe(true);
  });
});

describe('upload policy validation', () => {
  it('accepts a valid CSV import and rejects oversize/wrong-type files', () => {
    const ok = validateUpload({ filename: 'questions.csv', mimeType: 'text/csv', sizeBytes: 1000, purpose: 'question-import' });
    expect(ok.valid).toBe(true);
    expect(ok.safeName).toMatch(/questions\.csv$/);
    expect(validateUpload({ filename: 'x.exe', mimeType: 'application/octet-stream', sizeBytes: 10, purpose: 'question-import' }).valid).toBe(false);
    expect(validateUpload({ filename: 'big.csv', mimeType: 'text/csv', sizeBytes: 99 * 1024 * 1024, purpose: 'question-import' }).valid).toBe(false);
    expect(validateUpload({ filename: 'a.png', mimeType: 'image/png', sizeBytes: 100, purpose: 'answer-image' }).valid).toBe(true);
  });
});

describe('env AI configuration', () => {
  it('AI key is optional; absence means 503 at runtime, not fake success', () => {
    const cfg = validateEnv({ MONGODB_URI: 'mongodb://127.0.0.1:27017/db', JWT_SECRET: SECRET });
    expect(cfg.anthropicApiKey).toBeUndefined();
    expect(cfg.anthropicModel).toBe('claude-sonnet-4-5');
    const withKey = validateEnv({ MONGODB_URI: 'mongodb://127.0.0.1:27017/db', JWT_SECRET: SECRET, ANTHROPIC_API_KEY: 'sk-test', ANTHROPIC_MODEL: 'claude-opus-4-5' });
    expect(withKey.anthropicApiKey).toBe('sk-test');
    expect(withKey.anthropicModel).toBe('claude-opus-4-5');
  });
});
