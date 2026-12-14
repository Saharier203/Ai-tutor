import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { AppConfig } from '../src/config/env';
import { loginLimiter, registerLimiter } from '../src/modules/auth/auth.routes';
import { verifyPassword } from '../src/modules/auth/password';
import { verifyAccessToken } from '../src/shared/token';
import { User } from '../src/modules/users/user.model';
import { Class } from '../src/modules/curriculum/class.model';
import { CurriculumVersion } from '../src/modules/curriculum/curriculum-version.model';
import { parseDatabaseName, redactUri } from './helpers/mongodb-guard';

const TEST_DB_URI = process.env.TEST_MONGODB_URI ?? 'mongodb://127.0.0.1:27017/prostuti_test';
const TEST_JWT_SECRET = 'test-secret-at-least-32-characters-long!';
const CONNECT_TIMEOUT_MS = 8000;

// Guard (protocol + explicit parsed database name must contain "test",
// credentials redacted) lives in the shared helper — used by every DB suite.
const TEST_DB_NAME = parseDatabaseName(TEST_DB_URI);

const config: AppConfig = {
  mongodbUri: TEST_DB_URI,
  port: 5000,
  nodeEnv: 'test',
  corsOrigin: ['http://localhost:5173'],
  jwtSecret: TEST_JWT_SECRET,
  jwtAccessTtl: 900,
};

const app = createApp(config);
const LIMITER_KEYS = ['::ffff:127.0.0.1', '::1', '127.0.0.1'];

let dbAvailable = false;

beforeAll(async () => {
  try {
    await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: CONNECT_TIMEOUT_MS });
    dbAvailable = true;
    // The guard above proved the name contains "test"; drop only after a
    // successful connection so a failed connect never touches anything.
    await mongoose.connection.dropDatabase();
    await User.init();
    console.info(
      `[auth.db.test] connected — dropping/using database "${TEST_DB_NAME}" on ${new URL(TEST_DB_URI).hostname}`
    );
  } catch (err) {
    const reason = err instanceof Error ? redactUri(err.message) : 'unknown error';
    console.warn(
      `[auth.db.test] MongoDB unavailable (${reason}) — DB integration tests skipped. ` +
        'Start/allow access to MongoDB and re-run `pnpm test` to execute them.'
    );
  }
});

afterAll(async () => {
  if (dbAvailable) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

beforeEach(() => {
  for (const key of LIMITER_KEYS) {
    registerLimiter.resetKey(key);
    loginLimiter.resetKey(key);
  }
});

function itDb(name: string, fn: () => Promise<void>): void {
  it(name, async (ctx) => {
    if (!dbAvailable) {
      ctx.skip();
      return;
    }
    await fn();
  });
}

async function registerAndLogin(email: string, password: string): Promise<string> {
  await request(app)
    .post('/api/v1/auth/register')
    .send({ name: 'Test Student', email, password });
  const res = await request(app).post('/api/v1/auth/login').send({ email, password });
  return res.body.data.accessToken as string;
}

describe('User model', () => {
  itDb('normalizes email to lowercase and trims it', async () => {
    const user = await User.create({
      email: '  MixedCase@Example.COM ',
      passwordHash: 'scrypt$fake',
      role: 'student',
    });

    expect(user.email).toBe('mixedcase@example.com');
  });

  itDb('rejects a duplicate email with the Mongo duplicate-key code', async () => {
    await User.create({ email: 'dup@example.com', passwordHash: 'scrypt$fake', role: 'student' });

    let caught: unknown;
    try {
      await User.create({ email: 'dup@example.com', passwordHash: 'scrypt$fake2', role: 'student' });
    } catch (err) {
      caught = err;
    }

    expect(caught).toMatchObject({ code: 11000 });
  });

  itDb('defaults role to student and never selects passwordHash by default', async () => {
    const created = await User.create({ email: 'nobody@example.com', passwordHash: 'scrypt$fake' });
    expect(created.role).toBe('student');

    const found = await User.findById(created._id);
    expect(found).not.toBeNull();
    expect(found?.role).toBe('student');
    expect(found?.passwordHash).toBeUndefined();
  });
});

describe('POST /api/v1/auth/register', () => {
  itDb('creates a student account and returns the contract shape', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'New User', email: 'New.User@Example.COM', password: 'password123' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('New User');
    expect(res.body.data.email).toBe('new.user@example.com');
    expect(res.body.data.role).toBe('student');
    expect(res.body.data.onboardingCompleted).toBe(false);
    expect(typeof res.body.data.id).toBe('string');
    expect(res.body.data).toHaveProperty('createdAt');
    expect(res.body.data).not.toHaveProperty('passwordHash');
    expect(res.body.data).not.toHaveProperty('accessToken');
  });

  itDb('rejects a missing name with a field-specific message', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'noname@example.com', password: 'password123' });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('name is required');
  });

  itDb('rejects an invalid email with a field-specific message', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'New User', email: 'not-an-email', password: 'password123' });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('email must be a valid email');
  });

  itDb('rejects a short password with a field-specific message', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Short User', email: 'short@example.com', password: 'abc' });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('password must be at least 8 characters');
  });

  itDb('stores a password as a verifiable scrypt hash, never the plaintext', async () => {
    await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Stored User', email: 'stored@example.com', password: 'password123' });

    const user = await User.findOne({ email: 'stored@example.com' }).select('+passwordHash');
    expect(user).not.toBeNull();
    expect(user?.passwordHash).toMatch(/^scrypt\$32768\$8\$1\$/);
    expect(user?.passwordHash).not.toContain('password123');
    await expect(verifyPassword('password123', user!.passwordHash)).resolves.toBe(true);
    await expect(verifyPassword('wrong-password', user!.passwordHash)).resolves.toBe(false);
  });

  itDb('rejects an oversized password with a field-specific message', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Big User', email: 'big@example.com', password: 'a'.repeat(1025) });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('password must be at most 1024 characters');
  });

  itDb('rejects unknown fields including role injection', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Inject User', email: 'inject@example.com', password: 'password123', role: 'admin' });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Unexpected field: role');

    const stored = await User.findOne({ email: 'inject@example.com' });
    expect(stored).toBeNull();
  });

  itDb('returns 409 with the contract message for a duplicate email', async () => {
    await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Taken User', email: 'taken@example.com', password: 'password123' });

    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Taken User', email: 'TAKEN@example.com', password: 'password123' });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('An account with this email already exists');
  });
});

describe('POST /api/v1/auth/login', () => {
  itDb('returns a Bearer token and the public user on valid credentials', async () => {
    await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Login Student', email: 'login@example.com', password: 'password123' });

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'LOGIN@example.com ', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body.data.tokenType).toBe('Bearer');
    expect(res.body.data.expiresIn).toBe(900);
    expect(res.body.data.user).toEqual({
      id: expect.any(String),
      name: 'Login Student',
      email: 'login@example.com',
      role: 'student',
      onboardingCompleted: false,
      createdAt: expect.any(String),
    });
    expect(res.body.data).not.toHaveProperty('passwordHash');

    const verified = verifyAccessToken(res.body.data.accessToken, config);
    expect(verified.sub).toBe(res.body.data.user.id);
  });

  itDb('returns the identical 401 for a wrong password and an unknown email', async () => {
    await request(app)
      .post('/api/v1/auth/register')
      .send({ name: 'Known User', email: 'known@example.com', password: 'password123' });

    const wrongPassword = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'known@example.com', password: 'wrong-password' });
    const unknownEmail = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'missing@example.com', password: 'password123' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body).toEqual(unknownEmail.body);
    expect(wrongPassword.body.error.message).toBe('Invalid email or password');
  });

  itDb('rejects a missing password with a field-specific 400', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'nopass@example.com' });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('password is required');
  });
});

describe('GET /api/v1/users/me', () => {
  itDb('returns the token owner identity without passwordHash', async () => {
    const token = await registerAndLogin('me@example.com', 'password123');

    const res = await request(app)
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe('me@example.com');
    expect(res.body.data.role).toBe('student');
    expect(res.body.data).toHaveProperty('id');
    expect(res.body.data).toHaveProperty('createdAt');
    expect(res.body.data).not.toHaveProperty('passwordHash');
  });

  itDb('returns 401 Authentication required when the header is missing', async () => {
    const res = await request(app).get('/api/v1/users/me');

    expect(res.status).toBe(401);
    expect(res.body.error.message).toBe('Authentication required');
  });

  itDb('returns 401 Invalid or expired token for malformed credentials', async () => {
    const cases = [
      'Bearer not-a-token',
      'Basic dXNlcjpwYXNz',
      'Bearer aaaa.bbbb.cccc',
      `Bearer ${'x'.repeat(40)}.y.z`,
    ];

    for (const authorization of cases) {
      const res = await request(app).get('/api/v1/users/me').set('Authorization', authorization);
      expect(res.status).toBe(401);
      expect(res.body.error.message).toBe('Invalid or expired token');
    }
  });

  itDb('returns 401 for an expired token', async () => {
    const jwt = (await import('jsonwebtoken')).default;
    const expired = jwt.sign({ sub: 'any-user' }, TEST_JWT_SECRET, {
      algorithm: 'HS256',
      expiresIn: -10,
    });

    const res = await request(app)
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${expired}`);

    expect(res.status).toBe(401);
    expect(res.body.error.message).toBe('Invalid or expired token');
  });

  itDb('returns 401 when the token subject no longer exists', async () => {
    const token = await registerAndLogin('ghost@example.com', 'password123');
    await User.deleteOne({ email: 'ghost@example.com' });

    const res = await request(app)
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(401);
    expect(res.body.error.message).toBe('Invalid or expired token');
  });

  itDb('updates only the display name through PATCH /users/me', async () => {
    const token = await registerAndLogin('patch@example.com', 'password123');

    const res = await request(app)
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: '  Patched Name  ' });

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Patched Name');
    expect(res.body.data.email).toBe('patch@example.com');
    expect(res.body.data.onboarding.completed).toBe(false);
  });

  itDb('rejects email changes and leaves the stored email unchanged', async () => {
    const token = await registerAndLogin('patch-email@example.com', 'password123');

    const res = await request(app)
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ email: 'changed@example.com' });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Unexpected field: email');
    const unchanged = await User.findOne({ email: 'patch-email@example.com' });
    expect(unchanged?.email).toBe('patch-email@example.com');
  });

  itDb('persists onboarding and marks the profile complete', async () => {
    const token = await registerAndLogin('onboard@example.com', 'password123');
    const classDoc = await Class.create({
      name: 'Class 9',
      nameBn: 'নবম শ্রেণি',
      order: 9,
    });
    const versionDoc = await CurriculumVersion.create({
      class: classDoc._id,
      name: 'SSC 2027',
      nameBn: 'এসএসসি ২০২৭',
      order: 1,
    });

    const res = await request(app)
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({
        onboarding: {
          classId: String(classDoc._id),
          curriculumVersionId: String(versionDoc._id),
          goalIds: ['daily-habit', 'board-prep'],
          dailyMinutes: 60,
          examName: 'SSC পরীক্ষা',
          examYear: 2027,
          examDate: '2027-02-01',
          targetGpa: '5.00',
        },
      });

    expect(res.status).toBe(200);
    expect(res.body.data.onboarding).toMatchObject({
      completed: true,
      classId: String(classDoc._id),
      curriculumVersionId: String(versionDoc._id),
      goalIds: ['daily-habit', 'board-prep'],
      dailyMinutes: 60,
      examName: 'SSC পরীক্ষা',
      examYear: 2027,
      examDate: '2027-02-01',
      targetGpa: '5.00',
    });
    expect(res.body.data.onboarding.completedAt).toEqual(expect.any(String));

    const stored = await User.findOne({ email: 'onboard@example.com' });
    expect(stored?.onboardingCompleted).toBe(true);
    expect(String(stored?.class)).toBe(String(classDoc._id));
  });

  itDb('rejects a curriculum version that belongs to another class', async () => {
    const token = await registerAndLogin('mismatch@example.com', 'password123');
    const classA = await Class.create({ name: 'Class 10', nameBn: 'দশম শ্রেণি', order: 10 });
    const classB = await Class.create({ name: 'Class 11', nameBn: 'একাদশ শ্রেণি', order: 11 });
    const versionB = await CurriculumVersion.create({
      class: classB._id,
      name: 'HSC 2027',
      nameBn: 'এইচএসসি ২০২৭',
      order: 1,
    });

    const res = await request(app)
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({
        onboarding: {
          classId: String(classA._id),
          curriculumVersionId: String(versionB._id),
        },
      });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe(
      'Selected curriculum version does not belong to the selected class'
    );
  });
});

describe('auth endpoint rate limiting', () => {
  itDb('blocks the 6th register request within the window and recovers after resetKey', async () => {
    const payload = { name: 'Flood User', email: 'flood@example.com', password: 'abc' };

    for (let i = 0; i < 5; i++) {
      const res = await request(app).post('/api/v1/auth/register').send(payload);
      expect(res.status).toBe(400);
    }

    const blocked = await request(app).post('/api/v1/auth/register').send(payload);
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.message).toBe('Too many requests, please try again later');

    for (const key of LIMITER_KEYS) {
      registerLimiter.resetKey(key);
    }

    const afterReset = await request(app).post('/api/v1/auth/register').send(payload);
    expect(afterReset.status).toBe(400);
  });
});
