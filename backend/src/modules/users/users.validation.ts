import { z } from 'zod';

const ID_PATTERN = /^[0-9a-fA-F]{24}$/;
const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const TARGET_GPA_VALUES = ['5.00', '4.50', '4.00', '3.50', 'best'] as const;

function idField(field: string): z.ZodString {
  return z
    .string({ message: `${field} is required` })
    .regex(ID_PATTERN, `${field} must be a valid id`);
}

function optionalName(field: string): z.ZodOptional<z.ZodString> {
  return z
    .string({ message: `${field} must be a string` })
    .trim()
    .min(1, `${field} must not be empty`)
    .max(100, `${field} must be at most 100 characters`)
    .optional();
}

const onboardingSchema = z
  .object({
    classId: idField('classId').optional(),
    curriculumVersionId: idField('curriculumVersionId').optional(),
    goalIds: z
      .array(z.string().trim().min(1, 'goalIds must not contain empty values').max(50))
      .max(10, 'goalIds must contain at most 10 items')
      .optional(),
    dailyMinutes: z
      .number({ message: 'dailyMinutes must be a number' })
      .int('dailyMinutes must be an integer')
      .min(15, 'dailyMinutes must be at least 15')
      .max(1440, 'dailyMinutes must be at most 1440')
      .optional(),
    examName: optionalName('examName'),
    examYear: z
      .number({ message: 'examYear must be a number' })
      .int('examYear must be an integer')
      .min(2000, 'examYear must be at least 2000')
      .max(2100, 'examYear must be at most 2100')
      .optional(),
    examDate: z
      .union([
        z.string().regex(DATE_ONLY_PATTERN, 'examDate must be a valid date'),
        z.literal(''),
        z.null(),
      ])
      .optional(),
    targetGpa: z.enum(TARGET_GPA_VALUES, { message: 'targetGpa is not a supported value' }).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one onboarding field is required',
  });

export const updateMeSchema = z
  .object({
    name: z
      .string({ message: 'name must be a string' })
      .trim()
      .min(2, 'name must be at least 2 characters')
      .max(100, 'name must be at most 100 characters')
      .optional(),
    onboarding: onboardingSchema.optional(),
  })
  .strict()
  .refine((value) => value.name !== undefined || value.onboarding !== undefined, {
    message: 'At least one field is required',
  });

export type UpdateMeInput = z.infer<typeof updateMeSchema>;
export type OnboardingPatch = z.infer<typeof onboardingSchema>;
