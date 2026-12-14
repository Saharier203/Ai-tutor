import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { AppConfig } from '../src/config/env';

const testConfig: AppConfig = {
  mongodbUri: 'mongodb://127.0.0.1:27017/prostuti-test',
  port: 5000,
  nodeEnv: 'test',
  corsOrigin: ['http://localhost:5173'],
  jwtSecret: 'test-secret-at-least-32-characters-long!',
  jwtAccessTtl: 900,
};

describe('unknown routes', () => {
  it('returns HTTP 404 with the agreed error envelope', async () => {
    const app = createApp(testConfig);
    const res = await request(app).get('/api/v1/definitely-not-a-route');

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('success', false);
    expect(res.body.error).toHaveProperty('message');
    expect(typeof res.body.error.message).toBe('string');
    expect(res.body.error.message).toContain('GET /api/v1/definitely-not-a-route');
  });

  it('returns 404 for unknown methods on unknown paths', async () => {
    const app = createApp(testConfig);
    const res = await request(app).post('/api/v1/nope');

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('success', false);
    expect(res.body.error).toHaveProperty('message');
  });
});
