import { Schema, model, models } from 'mongoose';

export const QUESTION_TYPES = ['mcq', 'short', 'creative', 'written'] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];
export const QUESTION_STATUSES = ['draft', 'pending', 'approved', 'published', 'archived'] as const;
export type QuestionStatus = (typeof QUESTION_STATUSES)[number];
export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export interface RubricPointDoc { _id?: unknown; text: string; marks: number; alternative?: string }
export interface CreativePartDoc { _id?: unknown; key: string; text: string; marks: number; modelAnswer?: string }

export interface QuestionDocument {
  _id: unknown;
  type: QuestionType;
  status: QuestionStatus;
  source: 'manual' | 'import' | 'ai';
  classRef: unknown;
  curriculumVersion: unknown;
  subject: unknown;
  chapter?: unknown | null;
  topic?: unknown | null;
  text: string;
  difficulty: Difficulty;
  totalMarks: number;
  language: 'bn' | 'en';
  explanation?: string;
  options?: string[];
  correctOptions?: number[];
  multipleSelect?: boolean;
  passage?: string;
  creativeParts?: CreativePartDoc[];
  modelAnswer?: string;
  rubric?: RubricPointDoc[];
  /** Incremented on every rubric edit; exam attempts snapshot the version they used. */
  rubricVersion: number;
  commonMistakes?: string;
  evaluationInstructions?: string;
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const rubricPointSchema = new Schema<RubricPointDoc>(
  {
    text: { type: String, required: true, trim: true, maxlength: 500 },
    marks: { type: Number, required: true, min: 0 },
    alternative: { type: String, trim: true, maxlength: 500 },
  },
  { _id: false }
);

const creativePartSchema = new Schema<CreativePartDoc>(
  {
    key: { type: String, required: true, maxlength: 4 },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    marks: { type: Number, required: true, min: 0 },
    modelAnswer: { type: String, trim: true, maxlength: 4000 },
  },
  { _id: false }
);

const questionSchema = new Schema<QuestionDocument>(
  {
    type: { type: String, enum: QUESTION_TYPES, required: true, index: true },
    status: { type: String, enum: QUESTION_STATUSES, required: true, default: 'draft', index: true },
    source: { type: String, enum: ['manual', 'import', 'ai'], required: true, default: 'manual' },
    classRef: { type: Schema.Types.ObjectId, ref: 'Class', required: true },
    curriculumVersion: { type: Schema.Types.ObjectId, ref: 'CurriculumVersion', required: true },
    subject: { type: Schema.Types.ObjectId, ref: 'Subject', required: true },
    chapter: { type: Schema.Types.ObjectId, ref: 'Chapter', default: null },
    topic: { type: Schema.Types.ObjectId, ref: 'Topic', default: null },
    text: { type: String, required: true, trim: true, maxlength: 5000 },
    difficulty: { type: String, enum: DIFFICULTIES, required: true, default: 'easy' },
    totalMarks: { type: Number, required: true, min: 0 },
    language: { type: String, enum: ['bn', 'en'], required: true, default: 'bn' },
    explanation: { type: String, trim: true, maxlength: 4000 },
    options: { type: [String] },
    correctOptions: { type: [Number] },
    multipleSelect: { type: Boolean, default: false },
    passage: { type: String, trim: true, maxlength: 8000 },
    creativeParts: { type: [creativePartSchema] },
    modelAnswer: { type: String, trim: true, maxlength: 8000 },
    rubric: { type: [rubricPointSchema] },
    rubricVersion: { type: Number, required: true, default: 1 },
    commonMistakes: { type: String, trim: true, maxlength: 4000 },
    evaluationInstructions: { type: String, trim: true, maxlength: 4000 },
    createdBy: { type: String, trim: true },
  },
  { timestamps: true }
);

questionSchema.index({ subject: 1, status: 1, createdAt: -1 });

export const Question = models.Question ?? model<QuestionDocument>('Question', questionSchema);
