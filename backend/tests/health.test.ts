import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { AppConfig } from '../src/config/env';
import { getDatabaseState } from '../src/modules/health/health.routes';

const testConfig: AppConfig = {
  mongodbUri: 'mongodb://127.0.0.1:27017/prostuti-test',
  port: 5000,
  nodeEnv: 'test',
  corsOrigin: ['http://localhost:5173'],
  jwtSecret: 'test-secret-at-least-32-characters-long!',
  jwtAccessTtl: 900,
};

describe('GET /api/v1/health', () => {
  it('returns HTTP 200 with the agreed success envelope', async () => {
    const app = createApp(testConfig);
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('success', true);
    expect(res.body.data).toHaveProperty('status', 'ok');
    expect(res.body.data).toHaveProperty('environment', 'test');
    expect(typeof res.body.data.uptime).toBe('number');
  });

  it('reports the database connection state (disconnected in tests)', async () => {
    const app = createApp(testConfig);
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('database', 'disconnected');
  });
});

describe('getDatabaseState', () => {
  it('maps Mongoose readyState values to stable strings', () => {
    expect(getDatabaseState(0)).toBe('disconnected');
    expect(getDatabaseState(1)).toBe('connected');
    expect(getDatabaseState(2)).toBe('connecting');
    expect(getDatabaseState(3)).toBe('disconnecting');
    expect(getDatabaseState(99)).toBe('unknown');
  });
});
