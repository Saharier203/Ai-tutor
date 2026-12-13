import express from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { createRateLimit } from '../src/middleware/rateLimit';

function buildApp(limit: number): express.Express {
  const app = express();
  const limiter = createRateLimit({ windowMs: 60_000, limit });
  app.get('/limited', limiter, (_req, res) => {
    res.status(200).json({ ok: true });
  });
  return app;
}

describe('rate limiting', () => {
  let app: express.Express;

  beforeEach(() => {
    app = buildApp(2);
  });

  it('allows requests under the limit and returns the success body', async () => {
    const first = await request(app).get('/limited');
    const second = await request(app).get('/limited');

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
  });

  it('returns HTTP 429 with the standard error envelope once the limit is reached', async () => {
    await request(app).get('/limited');
    await request(app).get('/limited');
    const blocked = await request(app).get('/limited');

    expect(blocked.status).toBe(429);
    expect(blocked.body).toHaveProperty('success', false);
    expect(blocked.body.error).toHaveProperty('message', 'Too many requests, please try again later');
    expect(blocked.headers['ratelimit-limit']).toBe('2');
    expect(blocked.headers['ratelimit-remaining']).toBe('0');
  });

  it('does not send the legacy X-RateLimit-* headers', async () => {
    await request(app).get('/limited');
    await request(app).get('/limited');
    const blocked = await request(app).get('/limited');

    expect(blocked.headers['x-ratelimit-limit']).toBeUndefined();
    expect(blocked.headers['x-ratelimit-remaining']).toBeUndefined();
  });

  it('ignores client-supplied X-Forwarded-For while trust proxy is disabled', async () => {
    // trust proxy is intentionally off (backend assumed directly exposed).
    // express-rate-limit logs a one-time ERR_ERL_UNEXPECTED_X_FORWARDED_FOR
    // warning for the first forwarded request, then keys on the TCP peer —
    // rotating fake XFF values must not bypass the limit.
    await request(app).get('/limited').set('X-Forwarded-For', '203.0.113.9');
    await request(app).get('/limited').set('X-Forwarded-For', '198.51.100.7');
    const blocked = await request(app).get('/limited').set('X-Forwarded-For', '192.0.2.15');

    expect(blocked.status).toBe(429);
    expect(blocked.body.error).toHaveProperty('message', 'Too many requests, please try again later');
  });
});
