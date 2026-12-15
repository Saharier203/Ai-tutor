import { Schema, model, models } from 'mongoose';

export const EXAM_STATUSES = ['draft', 'published', 'scheduled', 'closed', 'archived'] as const;
export type ExamStatus = (typeof EXAM_STATUSES)[number];

export interface ExamDocument {
  _id: unknown;
  title: string;
  description?: string;
  status: ExamStatus;
  classRef: unknown;
  curriculumVersion: unknown;
  subject: unknown;
  chapters: unknown[];
  topics: unknown[];
  questionTypes: string[];
  questions: unknown[];
  autoSelect: boolean;
  difficultyDistribution: { easy: number; medium: number; hard: number };
  totalMarks: number;
  durationMinutes: number;
  questionCount: number;
  startAt?: Date | null;
  endAt?: Date | null;
  attemptLimit: number;
  randomizeQuestions: boolean;
  randomizeOptions: boolean;
  showExplanations: boolean;
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const examSchema = new Schema<ExamDocument>(
  {
    title: { type: String, required: true, trim: true, maxlength: 300 },
    description: { type: String, trim: true, maxlength: 4000 },
    status: { type: String, enum: EXAM_STATUSES, required: true, default: 'draft', index: true },
    classRef: { type: Schema.Types.ObjectId, ref: 'Class', required: true },
    curriculumVersion: { type: Schema.Types.ObjectId, ref: 'CurriculumVersion', required: true },
    subject: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
    chapters: [{ type: Schema.Types.ObjectId, ref: 'Chapter' }],
    topics: [{ type: Schema.Types.ObjectId, ref: 'Topic' }],
    questionTypes: { type: [String], default: [] },
    questions: [{ type: Schema.Types.ObjectId, ref: 'Question' }],
    autoSelect: { type: Boolean, default: false },
    difficultyDistribution: {
      type: new Schema(
        {
          easy: { type: Number, default: 0, min: 0, max: 100 },
          medium: { type: Number, default: 0, min: 0, max: 100 },
          hard: { type: Number, default: 0, min: 0, max: 100 },
        },
        { _id: false }
      ),
      default: { easy: 40, medium: 40, hard: 20 },
    },
    totalMarks: { type: Number, required: true, min: 0 },
    durationMinutes: { type: Number, required: true, min: 1 },
    questionCount: { type: Number, required: true, min: 0 },
    startAt: { type: Date, default: null },
    endAt: { type: Date, default: null },
    attemptLimit: { type: Number, default: 1, min: 1 },
    randomizeQuestions: { type: Boolean, default: true },
    randomizeOptions: { type: Boolean, default: true },
    showExplanations: { type: Boolean, default: true },
    createdBy: { type: String, trim: true },
  },
  { timestamps: true }
);

export const Exam = models.Exam ?? model<ExamDocument>('Exam', examSchema);
