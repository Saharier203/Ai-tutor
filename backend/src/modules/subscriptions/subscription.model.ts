import { Schema, model, models } from 'mongoose';

export interface PlanDocument {
  _id: unknown;
  name: string;
  priceBdt: number;
  mcqPerDay: number;
  writtenPerMonth: number;
  durationDays: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const planSchema = new Schema<PlanDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    priceBdt: { type: Number, required: true, min: 0 },
    mcqPerDay: { type: Number, required: true, min: 0 },
    writtenPerMonth: { type: Number, required: true, min: 0 },
    durationDays: { type: Number, required: true, min: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);
export const Plan = models.Plan ?? model<PlanDocument>('Plan', planSchema);

export const PAYMENT_STATUSES = ['pending', 'successful', 'failed', 'refunded'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export interface PaymentDocument {
  _id: unknown;
  student: unknown;
  plan?: unknown | null;
  transactionRef: string;
  amountBdt: number;
  provider: string;
  status: PaymentStatus;
  /** Review queue marker only — setting this never issues a real refund. */
  refundReviewRequestedAt?: Date | null;
  paidAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<PaymentDocument>(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    plan: { type: Schema.Types.ObjectId, ref: 'Plan', default: null },
    transactionRef: { type: String, required: true, trim: true, maxlength: 120, index: true },
    amountBdt: { type: Number, required: true, min: 0 },
    provider: { type: String, required: true, trim: true, maxlength: 80 },
    status: { type: String, enum: PAYMENT_STATUSES, required: true, default: 'pending', index: true },
    refundReviewRequestedAt: { type: Date, default: null },
    paidAt: { type: Date, default: null },
  },
  { timestamps: true }
);
paymentSchema.index({ transactionRef: 1, createdAt: -1 });
export const Payment = models.Payment ?? model<PaymentDocument>('Payment', paymentSchema);
