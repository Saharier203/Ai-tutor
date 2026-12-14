import { z } from 'zod';

export const registerSchema = z
  .object({
    name: z
      .string({ message: 'name is required' })
      .trim()
      .min(2, 'name must be at least 2 characters')
      .max(100, 'name must be at most 100 characters'),
    email: z.email({ message: 'email must be a valid email' }).max(254, 'email must be at most 254 characters'),
    password: z
      .string()
      .min(8, 'password must be at least 8 characters')
      .max(1024, 'password must be at most 1024 characters'),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.email({ message: 'email must be a valid email' }).max(254, 'email must be at most 254 characters'),
    password: z.string().min(1, 'password is required').max(1024, 'password must be at most 1024 characters'),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

/**
 * Flattens a ZodError into the first field error for the API message.
 * Unknown keys map to the contract's `Unexpected field: <name>` message.
 */
export function formatZodError(error: z.ZodError): string {
  for (const issue of error.issues) {
    if (issue.code === 'unrecognized_keys' && issue.keys.length > 0) {
      return `Unexpected field: ${issue.keys[0]}`;
    }
    return issue.message;
  }
  return 'Invalid request body';
}
