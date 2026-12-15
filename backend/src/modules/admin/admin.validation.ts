import { z } from 'zod';
import { idField } from '../curriculum/curriculum.validation';
import { COMPLAINT_STATUSES } from '../complaints/complaint.model';
import { PAYMENT_STATUSES } from '../subscriptions/subscription.model';

export const adminListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(100).optional(),
    role: z.enum(['student', 'staff', 'admin']).optional(),
    status: z.enum(['active', 'inactive']).optional(),
  })
  .strict();

export const userStatusSchema = z.object({ isActive: z.boolean() }).strict();

export const planSchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    priceBdt: z.number().min(0),
    mcqPerDay: z.number().int().min(0),
    writtenPerMonth: z.number().int().min(0),
    durationDays: z.number().int().min(1),
    isActive: z.boolean().optional(),
  })
  .strict();

export const complaintListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    status: z.enum(COMPLAINT_STATUSES).optional(),
    search: z.string().trim().max(100).optional(),
  })
  .strict();

export const complaintResolveSchema = z
  .object({
    status: z.enum(['resolved', 'rejected', 'closed']),
    correctedMarks: z.number().min(0).optional(),
    reviewerNote: z.string().trim().max(4000).optional(),
  })
  .strict();

export const paymentListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    status: z.enum(PAYMENT_STATUSES).optional(),
    search: z.string().trim().max(100).optional(),
  })
  .strict();

export const resourceSchema = z
  .object({
    title: z.string().trim().min(1).max(300),
    description: z.string().trim().max(4000).optional(),
    kind: z.enum(['book', 'pdf', 'notes', 'reference']).default('notes'),
    classId: idField('classId').optional(),
    subjectId: idField('subjectId').optional(),
    chapterId: idField('chapterId').optional(),
    language: z.enum(['bn', 'en']).default('bn'),
    url: z.string().trim().min(1).max(2000),
    visibility: z.enum(['draft', 'published', 'archived']).default('draft'),
  })
  .strict();

export const contentSchema = z
  .object({
    kind: z.enum(['faq', 'blog', 'announcement', 'home', 'feature', 'contact']),
    title: z.string().trim().min(1).max(300),
    body: z.string().trim().min(1).max(20000),
    status: z.enum(['draft', 'published']).default('draft'),
  })
  .strict();

export const notificationSchema = z
  .object({
    title: z.string().trim().min(1).max(200),
    message: z.string().trim().min(1).max(2000),
    audience: z.string().trim().min(1).max(200),
    publishAt: z.string().datetime().optional(),
    status: z.enum(['draft', 'scheduled', 'sent']).optional(),
  })
  .strict();

export const auditListQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(100).optional(),
    action: z.string().trim().max(120).optional(),
  })
  .strict();

export const uploadValidateSchema = z
  .object({
    filename: z.string().trim().min(1).max(255),
    mimeType: z.string().trim().min(1).max(120),
    sizeBytes: z.number().int().min(1),
    purpose: z.enum(['question-import', 'ai-source', 'resource', 'answer-image']),
  })
  .strict();

/** Pure upload policy (unit-testable). Binary storage itself is configured in deployment (see docs). */
const UPLOAD_POLICY: Record<string, { extensions: string[]; mimePrefixes: string[]; maxBytes: number }> = {
  'question-import': { extensions: ['csv', 'json', 'xlsx'], mimePrefixes: ['text/csv', 'application/json', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'], maxBytes: 5 * 1024 * 1024 },
  'ai-source': { extensions: ['pdf', 'doc', 'docx', 'txt'], mimePrefixes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'], maxBytes: 20 * 1024 * 1024 },
  resource: { extensions: ['pdf', 'docx', 'txt', 'png', 'jpg', 'jpeg'], mimePrefixes: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'image/'], maxBytes: 20 * 1024 * 1024 },
  'answer-image': { extensions: ['png', 'jpg', 'jpeg', 'webp'], mimePrefixes: ['image/'], maxBytes: 10 * 1024 * 1024 },
};

export function validateUpload(input: { filename: string; mimeType: string; sizeBytes: number; purpose: string }): { valid: boolean; errors: string[]; safeName?: string } {
  const policy = UPLOAD_POLICY[input.purpose];
  if (!policy) return { valid: false, errors: [`Unknown upload purpose "${input.purpose}"`] };
  const errors: string[] = [];
  const ext = input.filename.split('.').pop()?.toLowerCase() ?? '';
  if (!policy.extensions.includes(ext)) errors.push(`Extension ".${ext}" not allowed for ${input.purpose}`);
  if (!policy.mimePrefixes.some((p) => input.mimeType === p || input.mimeType.startsWith(p))) errors.push(`MIME type "${input.mimeType}" not allowed for ${input.purpose}`);
  if (input.sizeBytes > policy.maxBytes) errors.push(`File exceeds ${policy.maxBytes} byte limit for ${input.purpose}`);
  const safeBase = input.filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const safeName = errors.length === 0 ? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeBase}` : undefined;
  return { valid: errors.length === 0, errors, safeName };
}
