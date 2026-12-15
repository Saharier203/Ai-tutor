import { Schema, model, models } from 'mongoose';

export const EVALUATION_STATUSES = ['queued', 'processing', 'completed', 'failed', 'needs_review', 'needs_resubmission'] as const;
export type EvaluationStatus = (typeof EVALUATION_STATUSES)[number];

export interface AiResultDoc {
  questionId: string;
  awardedMarks: number;
  maxMarks: number;
  detectedAnswer: string;
  mistakes: string[];
  explanation: string;
  suggestedAnswer: string;
  confidence: number;
  needsReview: boolean;
  model: string;
  gradedAt: Date;
}

export interface ReviewDoc {
  awardedMarks: number;
  feedback: string;
  reviewerId: string;
  reviewedAt: Date;
}

export interface EvaluationDocument {
  _id: unknown;
  student: unknown;
  exam?: unknown | null;
  question: unknown;
  /** Snapshot of rubric version used at grading time (later rubric edits don't rewrite history). */
  rubricVersion: number;
  maxMarks: number;
  answerImageRef?: string;
  status: EvaluationStatus;
  aiResult?: AiResultDoc | null; // original AI output — never overwritten by reviewers
  review?: ReviewDoc | null; // human correction kept separate
  reviewReason?: string;
  attempts: number;
  submittedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const aiResultSchema = new Schema<AiResultDoc>(
  {
    questionId: { type: String, required: true },
    awardedMarks: { type: Number, required: true, min: 0 },
    maxMarks: { type: Number, required: true, min: 0 },
    detectedAnswer: { type: String, default: '' },
    mistakes: { type: [String], default: [] },
    explanation: { type: String, default: '' },
    suggestedAnswer: { type: String, default: '' },
    confidence: { type: Number, required: true, min: 0, max: 1 },
    needsReview: { type: Boolean, default: false },
    model: { type: String, required: true },
    gradedAt: { type: Date, required: true },
  },
  { _id: false }
);

const reviewSchema = new Schema<ReviewDoc>(
  {
    awardedMarks: { type: Number, required: true, min: 0 },
    feedback: { type: String, required: true, trim: true, maxlength: 4000 },
    reviewerId: { type: String, required: true },
    reviewedAt: { type: Date, required: true },
  },
  { _id: false }
);

const evaluationSchema = new Schema<EvaluationDocument>(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    exam: { type: Schema.Types.ObjectId, ref: 'Exam', default: null },
    question: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
    rubricVersion: { type: Number, required: true, default: 1 },
    maxMarks: { type: Number, required: true, min: 0 },
    answerImageRef: { type: String, trim: true, maxlength: 500 },
    status: { type: String, enum: EVALUATION_STATUSES, required: true, default: 'queued', index: true },
    aiResult: { type: aiResultSchema, default: null },
    review: { type: reviewSchema, default: null },
    reviewReason: { type: String, trim: true, maxlength: 1000 },
    attempts: { type: Number, default: 0, min: 0 },
    submittedAt: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true }
);

evaluationSchema.index({ status: 1, submittedAt: -1 });
evaluationSchema.index({ student: 1, submittedAt: -1 });

export const Evaluation = models.Evaluation ?? model<EvaluationDocument>('Evaluation', evaluationSchema);

/** Pure state-machine guard (unit-testable). */
export const EVALUATION_TRANSITIONS: Record<EvaluationStatus, EvaluationStatus[]> = {
  queued: ['processing', 'failed', 'needs_resubmission'],
  processing: ['completed', 'failed', 'needs_review', 'needs_resubmission'],
  completed: ['needs_review'],
  failed: ['queued', 'needs_review', 'needs_resubmission'],
  needs_review: ['completed', 'needs_resubmission', 'failed'],
  needs_resubmission: ['queued'],
};

export function canTransitionEvaluation(from: EvaluationStatus, to: EvaluationStatus): boolean {
  if (from === to) return true;
  return (EVALUATION_TRANSITIONS[from] ?? []).includes(to);
}
