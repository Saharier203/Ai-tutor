import { z } from 'zod';

/**
 * Flattens a ZodError into the first field error for the API message.
 * Unknown keys map to the contract's `Unexpected field: <name>` message.
 *
 * Shared copy (Phase 3.1) with the same semantics as the auth module's
 * module-local `formatZodError` — the auth module is intentionally untouched.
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

/**
 * Runs a schema against raw input (body, query, or params) and returns either
 * the parsed data or the contract error message — callers respond 400 with
 * the message when `data` is undefined.
 */
export function parseInput<T>(
  schema: z.ZodType<T>,
  input: unknown
): { data?: T; message?: string } {
  const result = schema.safeParse(input);
  if (!result.success) {
    return { message: formatZodError(result.error) };
  }
  return { data: result.data };
}
