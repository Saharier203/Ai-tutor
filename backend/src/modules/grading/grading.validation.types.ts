import type { z } from 'zod';
import type { createEvaluationSchema } from './grading.validation';

export type CreateEvaluationInput = z.infer<typeof createEvaluationSchema>;
