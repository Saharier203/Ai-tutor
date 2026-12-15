import { z } from 'zod';

const ID_PATTERN = /^[0-9a-fA-F]{24}$/;
const NAME_MAX = 100;

/** 24-hex MongoDB id: missing → "<field> is required"; malformed → "<field> must be a valid id". */
export function idField(field: string): z.ZodString {
  return z
    .string({ message: `${field} is required` })
    .regex(ID_PATTERN, `${field} must be a valid id`);
}

function requiredName(field: string): z.ZodString {
  return z
    .string({ message: `${field} is required` })
    .trim()
    .min(1, `${field} must not be empty`)
    .max(NAME_MAX, `${field} must be at most ${NAME_MAX} characters`);
}

function optionalName(field: string): z.ZodOptional<z.ZodString> {
  return z
    .string({ message: `${field} must be a string` })
    .trim()
    .min(1, `${field} must not be empty`)
    .max(NAME_MAX, `${field} must be at most ${NAME_MAX} characters`)
    .optional();
}

function requiredOrder(): z.ZodNumber {
  return z
    .number({ message: 'order must be a number' })
    .int('order must be an integer')
    .min(0, 'order must be at least 0');
}

const paginationFields = {
  page: z.coerce
    .number({ message: 'page must be a number' })
    .int('page must be an integer')
    .min(1, 'page must be at least 1')
    .default(1),
  limit: z.coerce
    .number({ message: 'limit must be a number' })
    .int('limit must be an integer')
    .min(1, 'limit must be at least 1')
    .max(100, 'limit must be at most 100')
    .default(20),
};

/**
 * Phase 3.1.2 staff-only flag: only the exact strings "true"/"false" are
 * accepted (a query string never coerces to boolean the way `z.coerce.boolean`
 * would — that would treat "false" as true). Absent → false (active-only).
 * The route-level gate (`curriculum.routes.ts`) runs before this validation
 * and rejects non-staff callers who pass the literal value "true".
 */
const includeInactiveField = z
  .string({ message: 'includeInactive must be a boolean' })
  .refine((v) => v === 'true' || v === 'false', { message: 'includeInactive must be a boolean' })
  .optional()
  .transform((v) => v === 'true');

export const classIdParam = idField('classId');
export const curriculumVersionIdParam = idField('curriculumVersionId');
export const subjectIdParam = idField('subjectId');
export const chapterIdParam = idField('chapterId');
export const topicIdParam = idField('topicId');

export const listQuerySchema = z
  .object({ ...paginationFields, includeInactive: includeInactiveField })
  .strict();

export const subjectsListQuerySchema = z
  .object({
    classId: classIdParam,
    curriculumVersionId: curriculumVersionIdParam,
    ...paginationFields,
    includeInactive: includeInactiveField,
  })
  .strict();

const optionalText = (field: string) =>
  z.string({ message: `${field} must be a string` }).trim().max(1000, `${field} is too long`).optional();

export const createClassSchema = z
  .object({
    name: requiredName('name'),
    nameBn: requiredName('nameBn'),
    order: requiredOrder(),
    description: optionalText('description'),
  })
  .strict();

export const createCurriculumVersionSchema = z
  .object({
    classId: classIdParam,
    name: requiredName('name'),
    nameBn: requiredName('nameBn'),
    order: requiredOrder(),
    year: z.number({ message: 'year must be a number' }).int().min(2000).max(2100).optional(),
    language: z.enum(['bn', 'en'], { message: 'language must be bn or en' }).optional(),
  })
  .strict();

export const createSubjectSchema = z
  .object({
    curriculumVersionId: curriculumVersionIdParam,
    name: requiredName('name'),
    nameBn: requiredName('nameBn'),
    order: requiredOrder(),
    description: optionalText('description'),
    icon: z.string({ message: 'icon must be a string' }).trim().max(500).optional(),
  })
  .strict();

export const createChapterSchema = z
  .object({
    subjectId: subjectIdParam,
    name: requiredName('name'),
    nameBn: requiredName('nameBn'),
    order: requiredOrder(),
    chapterNumber: z.number({ message: 'chapterNumber must be a number' }).int().min(0).optional(),
    description: optionalText('description'),
  })
  .strict();

export const createTopicSchema = z
  .object({
    chapterId: chapterIdParam,
    name: requiredName('name'),
    nameBn: requiredName('nameBn'),
    order: requiredOrder(),
  })
  .strict();

/** Shared PATCH body for all five entities: ≥1 field, parent refs never accepted. */
export const updateSchema = z
  .object({
    name: optionalName('name'),
    nameBn: optionalName('nameBn'),
    order: requiredOrder().optional(),
    isActive: z.boolean({ message: 'isActive must be a boolean' }).optional(),
    description: optionalText('description'),
    icon: z.string({ message: 'icon must be a string' }).trim().max(500).optional(),
    chapterNumber: z.number({ message: 'chapterNumber must be a number' }).int().min(0).optional(),
    year: z.number({ message: 'year must be a number' }).int().min(2000).max(2100).optional(),
    language: z.enum(['bn', 'en'], { message: 'language must be bn or en' }).optional(),
  })
  .strict()
  .refine((obj) => Object.keys(obj).length > 0, {
    message: 'At least one field is required',
  });

export type ListQuery = z.infer<typeof listQuerySchema>;
export type SubjectsListQuery = z.infer<typeof subjectsListQuerySchema>;
export type CreateClassInput = z.infer<typeof createClassSchema>;
export type CreateCurriculumVersionInput = z.infer<typeof createCurriculumVersionSchema>;
export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;
export type CreateChapterInput = z.infer<typeof createChapterSchema>;
export type CreateTopicInput = z.infer<typeof createTopicSchema>;
export type UpdateInput = z.infer<typeof updateSchema>;
