import { Schema, model, models } from 'mongoose';

export interface AiUsageDocument {
  _id: unknown;
  userId?: string;
  feature: 'generation' | 'grading';
  model: string;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
  latencyMs: number;
  status: 'succeeded' | 'failed';
  errorCategory?: string;
  relatedQuestionId?: string;
  evaluationId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const aiUsageSchema = new Schema<AiUsageDocument>(
  {
    userId: { type: String, trim: true },
    feature: { type: String, enum: ['generation', 'grading'], required: true, index: true },
    model: { type: String, required: true, trim: true },
    inputTokens: { type: Number, default: 0, min: 0 },
    outputTokens: { type: Number, default: 0, min: 0 },
    estimatedCostUsd: { type: Number, default: 0, min: 0 },
    latencyMs: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['succeeded', 'failed'], required: true },
    errorCategory: { type: String, trim: true, maxlength: 120 },
    relatedQuestionId: { type: String, trim: true },
    evaluationId: { type: String, trim: true },
  },
  { timestamps: true }
);

aiUsageSchema.index({ createdAt: -1 });

export const AiUsage = models.AiUsage ?? model<AiUsageDocument>('AiUsage', aiUsageSchema);

/** Rough per-1M-token pricing placeholders (USD) — override via env in production. */
const PRICING_PER_1M: Record<string, { input: number; output: number }> = {
  default: { input: 3, output: 15 },
};
export function estimateCostUsd(modelName: string, inputTokens: number, outputTokens: number): number {
  const p = PRICING_PER_1M[modelName] ?? PRICING_PER_1M.default;
  return Number((((inputTokens / 1_000_000) * p.input + (outputTokens / 1_000_000) * p.output)).toFixed(6));
}
