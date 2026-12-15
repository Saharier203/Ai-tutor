import { Schema, model, models } from 'mongoose';

export const COMPLAINT_STATUSES = ['open', 'resolved', 'rejected', 'closed'] as const;
export type ComplaintStatus = (typeof COMPLAINT_STATUSES)[number];

export interface ComplaintHistoryEntry { _id?: unknown; note: string; actor?: string; at: Date }

export interface ComplaintDocument {
  _id: unknown;
  student: unknown;
  evaluation?: unknown | null;
  exam?: unknown | null;
  question?: unknown | null;
  aiMarks: number;
  reason: string;
  status: ComplaintStatus;
  correctedMarks?: number | null;
  reviewerNote?: string;
  history: ComplaintHistoryEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const historySchema = new Schema<ComplaintHistoryEntry>(
  {
    note: { type: String, required: true, trim: true, maxlength: 2000 },
    actor: { type: String, trim: true },
    at: { type: Date, required: true, default: Date.now },
  },
  { _id: false }
);

const complaintSchema = new Schema<ComplaintDocument>(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    evaluation: { type: Schema.Types.ObjectId, ref: 'Evaluation', default: null },
    exam: { type: Schema.Types.ObjectId, ref: 'Exam', default: null },
    question: { type: Schema.Types.ObjectId, ref: 'Question', default: null },
    aiMarks: { type: Number, required: true, min: 0 },
    reason: { type: String, required: true, trim: true, maxlength: 4000 },
    status: { type: String, enum: COMPLAINT_STATUSES, required: true, default: 'open', index: true },
    correctedMarks: { type: Number, default: null, min: 0 },
    reviewerNote: { type: String, trim: true, maxlength: 4000 },
    history: { type: [historySchema], default: [] },
  },
  { timestamps: true }
);

export const Complaint = models.Complaint ?? model<ComplaintDocument>('Complaint', complaintSchema);
