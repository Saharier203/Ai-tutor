import { describe, expect, it, vi } from 'vitest';
import { errorHandler } from '../src/middleware/errorHandler';

function createMockRes() {
  const res = {
    statusCode: 0,
    body: undefined as unknown,
    status(code: number) {
      this.statusCode = code;
      return this;
    },
    json(payload: unknown) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

describe('errorHandler', () => {
  it('responds with HTTP 500 and the agreed error envelope', () => {
    const res = createMockRes();
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    errorHandler(
      new Error('boom'),
      {} as never,
      res as never,
      (() => {}) as never
    );

    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({
      success: false,
      error: { message: 'Internal server error' },
    });
    expect(consoleSpy).toHaveBeenCalled();
    consoleSpy.mockRestore();
  });

  it('does not leak internal error details to the client', () => {
    const res = createMockRes();
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    errorHandler(
      new Error('sensitive database connection string details'),
      {} as never,
      res as never,
      (() => {}) as never
    );

    expect(JSON.stringify(res.body)).not.toContain('sensitive');
    consoleSpy.mockRestore();
  });
});
