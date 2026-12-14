import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { AppConfig } from '../src/config/env';

const LOCALHOST_ORIGIN = 'http://localhost:5173';
const VERCEL_ORIGIN = 'https://aitutor-topaz-five.vercel.app';
const UNAPPROVED_ORIGIN = 'https://evil.example.com';

const testConfig: AppConfig = {
  mongodbUri: 'mongodb://127.0.0.1:27017/prostuti-test',
  port: 5000,
  nodeEnv: 'test',
  corsOrigin: [LOCALHOST_ORIGIN, VERCEL_ORIGIN],
  jwtSecret: 'test-secret-at-least-32-characters-long!',
  jwtAccessTtl: 900,
};

const app = createApp(testConfig);
const acao = (res: request.Response): string | undefined =>
  res.headers['access-control-allow-origin'];

describe('CORS Access-Control-Allow-Origin (actual response headers)', () => {
  it('reflects the exact localhost origin for an allowed request', async () => {
    const res = await request(app).get('/api/v1/health').set('Origin', LOCALHOST_ORIGIN);

    expect(res.status).toBe(200);
    expect(acao(res)).toBe(LOCALHOST_ORIGIN);
    expect(res.headers.vary).toContain('Origin');
  });

  it('reflects the exact Vercel production origin for an allowed request', async () => {
    const res = await request(app).get('/api/v1/health').set('Origin', VERCEL_ORIGIN);

    expect(res.status).toBe(200);
    expect(acao(res)).toBe(VERCEL_ORIGIN);
  });

  it('emits a single origin, never a comma-separated allowlist', async () => {
    const res = await request(app).get('/api/v1/health').set('Origin', VERCEL_ORIGIN);

    const header = acao(res);
    expect(header).toBeDefined();
    expect(header).not.toContain(',');
    expect(header).not.toContain(LOCALHOST_ORIGIN);
  });

  it('does not grant CORS to an unapproved origin', async () => {
    const res = await request(app).get('/api/v1/health').set('Origin', UNAPPROVED_ORIGIN);

    expect(acao(res)).toBeUndefined();
  });

  it('does not emit Access-Control-Allow-Origin when no Origin header is sent', async () => {
    const res = await request(app).get('/api/v1/health');

    expect(acao(res)).toBeUndefined();
  });
});

describe('CORS OPTIONS preflight (actual response headers)', () => {
  it('answers an allowed preflight with 204 and the exact origin', async () => {
    const res = await request(app)
      .options('/api/v1/auth/register')
      .set('Origin', VERCEL_ORIGIN)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type');

    expect(res.status).toBe(204);
    expect(acao(res)).toBe(VERCEL_ORIGIN);
    expect(res.headers['access-control-allow-methods']).toContain('POST');
  });

  it('answers a localhost preflight with 204 and the exact origin', async () => {
    const res = await request(app)
      .options('/api/v1/auth/register')
      .set('Origin', LOCALHOST_ORIGIN)
      .set('Access-Control-Request-Method', 'POST');

    expect(res.status).toBe(204);
    expect(acao(res)).toBe(LOCALHOST_ORIGIN);
  });

  it('does not answer an unapproved preflight with a CORS grant', async () => {
    const res = await request(app)
      .options('/api/v1/auth/register')
      .set('Origin', UNAPPROVED_ORIGIN)
      .set('Access-Control-Request-Method', 'POST');

    expect(acao(res)).toBeUndefined();
  });
});
