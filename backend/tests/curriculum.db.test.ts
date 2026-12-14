import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { AppConfig } from '../src/config/env';
import { Chapter } from '../src/modules/curriculum/chapter.model';
import { Class } from '../src/modules/curriculum/class.model';
import { CurriculumVersion } from '../src/modules/curriculum/curriculum-version.model';
import { Subject } from '../src/modules/curriculum/subject.model';
import { Topic } from '../src/modules/curriculum/topic.model';
import { User } from '../src/modules/users/user.model';
import { signAccessToken } from '../src/shared/token';
import { redactUri, resolveTestDatabase } from './helpers/mongodb-guard';

const BASE_URI = process.env.TEST_MONGODB_URI ?? 'mongodb://127.0.0.1:27017/prostuti_test';
// Derive a suite-specific database so this file can run in a parallel Vitest
// worker alongside auth.db.test.ts without either suite dropping the other's
// data. The shared guard still refuses anything whose parsed name lacks "test".
const TEST_DB = resolveTestDatabase(BASE_URI, '_curriculum');
const TEST_JWT_SECRET = 'test-secret-at-least-32-characters-long!';
const CONNECT_TIMEOUT_MS = 8000;

const config: AppConfig = {
  mongodbUri: TEST_DB.uri,
  port: 5000,
  nodeEnv: 'test',
  corsOrigin: ['http://localhost:5173'],
  jwtSecret: TEST_JWT_SECRET,
  jwtAccessTtl: 900,
};

const app = createApp(config);

let dbAvailable = false;
let staffToken = '';
let adminToken = '';
let studentToken = '';

beforeAll(async () => {
  try {
    await mongoose.connect(TEST_DB.uri, { serverSelectionTimeoutMS: CONNECT_TIMEOUT_MS });
    dbAvailable = true;
    // The guard proved the derived name contains "test"; drop only after a
    // successful connection so a failed connect never touches anything.
    await mongoose.connection.dropDatabase();
    // Build the unique (collated) indexes up front — a conflicting or broken
    // index definition fails the suite loudly instead of masking duplicates.
    await Promise.all([
      Class.init(),
      CurriculumVersion.init(),
      Subject.init(),
      Chapter.init(),
      Topic.init(),
      User.init(),
    ]);
    const [staff, admin, student] = await User.create([
      { email: 'staff@curriculum.test', passwordHash: 'scrypt$fake', role: 'staff' },
      { email: 'admin@curriculum.test', passwordHash: 'scrypt$fake', role: 'admin' },
      { email: 'student@curriculum.test', passwordHash: 'scrypt$fake', role: 'student' },
    ]);
    staffToken = signAccessToken({ sub: String(staff._id) }, config);
    adminToken = signAccessToken({ sub: String(admin._id) }, config);
    studentToken = signAccessToken({ sub: String(student._id) }, config);
    console.info(
      `[curriculum.db.test] connected — dropping/using database "${TEST_DB.name}" on ${TEST_DB.host}`
    );
  } catch (err) {
    const reason = err instanceof Error ? redactUri(err.message) : 'unknown error';
    console.warn(
      `[curriculum.db.test] MongoDB unavailable (${reason}) — DB integration tests skipped. ` +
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

function itDb(name: string, fn: () => Promise<void>): void {
  it(name, async (ctx) => {
    if (!dbAvailable) {
      ctx.skip();
      return;
    }
    await fn();
  });
}

interface Fixture {
  class6: string;
  class7: string;
  class8: string;
  oldClass: string;
  v6: string;
  oldVersion: string;
  v7: string;
  legacyVersion: string;
  math: string;
  physics: string;
  retiredSubject: string;
  math7: string;
  algebra: string;
  geometry: string;
  oldChapter: string;
  linear: string;
  quadratics: string;
  oldTopic: string;
}

/**
 * Fixed hierarchy re-created before every test so mutations in one test can
 * never affect the assertions of another:
 *
 * Class 6 (order 1) ─ 2025 Version (v6) ─ Math ─ Algebra ─ Linear Equations
 *                      │                   │            └ Quadratics
 *                      │                   ├ Physics (order 1)
 *                      │                   └ Retired Subject (inactive)
 *                      └ Old Version (inactive)
 * Class 7 (order 0) ─ 2025 Version (v7, same name, other class) ─ Math
 * Class 8 (order 2)
 * Old Class (order 3, inactive) ─ Legacy Version (active)
 */
async function seed(): Promise<Fixture> {
  const [class6, class7, class8, oldClass] = await Class.create([
    { name: 'Class 6', nameBn: 'ষষ্ঠ', order: 1 },
    { name: 'Class 7', nameBn: 'সপ্তম', order: 0 },
    { name: 'Class 8', nameBn: 'অষ্টম', order: 2 },
    { name: 'Old Class', nameBn: 'পুরনো', order: 3, isActive: false },
  ]);
  const [v6, oldVersion, legacyVersion, v7] = await CurriculumVersion.create([
    { class: class6._id, name: '2025 Version', nameBn: '২০২৫', order: 0 },
    { class: class6._id, name: 'Old Version', nameBn: 'পুরনো', order: 1, isActive: false },
    { class: oldClass._id, name: 'Legacy Version', nameBn: 'লিগেসি', order: 0 },
    { class: class7._id, name: '2025 Version', nameBn: '২০২৫', order: 0 },
  ]);
  const [math, physics, retiredSubject, math7] = await Subject.create([
    { curriculumVersion: v6._id, name: 'Math', nameBn: 'গণিত', order: 0 },
    { curriculumVersion: v6._id, name: 'Physics', nameBn: 'পদার্থবিজ্ঞান', order: 1 },
    { curriculumVersion: v6._id, name: 'Retired Subject', nameBn: 'বাতিল', order: 2, isActive: false },
    { curriculumVersion: v7._id, name: 'Math', nameBn: 'গণিত', order: 0 },
  ]);
  const [algebra, geometry, oldChapter] = await Chapter.create([
    { subject: math._id, name: 'Algebra', nameBn: 'বীজগাণিতিক', order: 0 },
    { subject: math._id, name: 'Geometry', nameBn: 'জ্যামিতি', order: 1 },
    { subject: math._id, name: 'Old Chapter', nameBn: 'পুরনো', order: 2, isActive: false },
  ]);
  const [linear, quadratics, oldTopic] = await Topic.create([
    { chapter: algebra._id, name: 'Linear Equations', nameBn: 'রৈখিক', order: 0 },
    { chapter: algebra._id, name: 'Quadratics', nameBn: 'দ্বিঘাত', order: 1 },
    { chapter: algebra._id, name: 'Old Topic', nameBn: 'পুরনো', order: 2, isActive: false },
  ]);
  return {
    class6: String(class6._id),
    class7: String(class7._id),
    class8: String(class8._id),
    oldClass: String(oldClass._id),
    v6: String(v6._id),
    oldVersion: String(oldVersion._id),
    v7: String(v7._id),
    legacyVersion: String(legacyVersion._id),
    math: String(math._id),
    physics: String(physics._id),
    retiredSubject: String(retiredSubject._id),
    math7: String(math7._id),
    algebra: String(algebra._id),
    geometry: String(geometry._id),
    oldChapter: String(oldChapter._id),
    linear: String(linear._id),
    quadratics: String(quadratics._id),
    oldTopic: String(oldTopic._id),
  };
}

let fx: Fixture;

beforeEach(async () => {
  if (!dbAvailable) return;
  await Promise.all([
    Class.deleteMany({}),
    CurriculumVersion.deleteMany({}),
    Subject.deleteMany({}),
    Chapter.deleteMany({}),
    Topic.deleteMany({}),
  ]);
  fx = await seed();
});

function names(items: Array<{ name: string }>): string[] {
  return items.map((i) => i.name);
}

function bearer(token: string): string {
  return `Bearer ${token}`;
}

describe('public read permissions', () => {
  itDb('GET /classes is public and returns only active classes', async () => {
    const res = await request(app).get('/api/v1/curriculum/classes');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(names(res.body.data.items)).not.toContain('Old Class');
    expect(res.body.data.items.every((i: { isActive: boolean }) => i.isActive)).toBe(true);
  });

  itDb('nested public reads work without a token', async () => {
    const res = await request(app).get(`/api/v1/curriculum/classes/${fx.class6}/curriculum-versions`);
    expect(res.status).toBe(200);
    expect(names(res.body.data.items)).toEqual(['2025 Version']);
  });
});

describe('write permissions', () => {
  itDb('rejects an anonymous create with 401 Authentication required', async () => {
    const res = await request(app)
      .post('/api/v1/curriculum/classes')
      .send({ name: 'New Class', nameBn: 'নতুন', order: 9 });

    expect(res.status).toBe(401);
    expect(res.body.error.message).toBe('Authentication required');
  });

  itDb('rejects a student create with 403 Forbidden', async () => {
    const res = await request(app)
      .post('/api/v1/curriculum/classes')
      .set('Authorization', bearer(studentToken))
      .send({ name: 'New Class', nameBn: 'নতুন', order: 9 });

    expect(res.status).toBe(403);
    expect(res.body.error.message).toBe('Forbidden');
  });

  itDb('allows a staff create with 201 and the contract shape', async () => {
    const res = await request(app)
      .post('/api/v1/curriculum/classes')
      .set('Authorization', bearer(staffToken))
      .send({ name: 'New Class', nameBn: 'নতুন', order: 9 });

    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({
      id: expect.any(String),
      name: 'New Class',
      nameBn: 'নতুন',
      order: 9,
      isActive: true,
    });
    expect(res.body.data).not.toHaveProperty('createdAt');
  });

  itDb('allows an admin create with 201', async () => {
    const res = await request(app)
      .post('/api/v1/curriculum/topics')
      .set('Authorization', bearer(adminToken))
      .send({ chapterId: fx.algebra, name: 'Factorization', nameBn: 'উৎপাদক', order: 5 });

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('Factorization');
  });

  itDb('rejects a student PATCH with 403 and an anonymous PATCH with 401', async () => {
    const studentPatch = await request(app)
      .patch(`/api/v1/curriculum/classes/${fx.class6}`)
      .set('Authorization', bearer(studentToken))
      .send({ name: 'Hijacked' });
    expect(studentPatch.status).toBe(403);
    expect(studentPatch.body.error.message).toBe('Forbidden');

    const anonPatch = await request(app)
      .patch(`/api/v1/curriculum/classes/${fx.class6}`)
      .send({ name: 'Hijacked' });
    expect(anonPatch.status).toBe(401);
    expect(anonPatch.body.error.message).toBe('Authentication required');

    const unchanged = await Class.findById(fx.class6);
    expect(unchanged?.name).toBe('Class 6');
  });

  itDb('rejects unknown create fields with 400 (strict schema)', async () => {
    const res = await request(app)
      .post('/api/v1/curriculum/classes')
      .set('Authorization', bearer(staffToken))
      .send({ name: 'Sneaky', nameBn: 'x', order: 1, isActive: false });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('Unexpected field: isActive');
  });
});

describe('includeInactive flag (staff/admin only)', () => {
  itDb('rejects an anonymous includeInactive=true with 401 before any data is read', async () => {
    const res = await request(app).get('/api/v1/curriculum/classes?includeInactive=true');

    expect(res.status).toBe(401);
    expect(res.body.error.message).toBe('Authentication required');
  });

  itDb('rejects a student includeInactive=true with 403 Forbidden', async () => {
    const res = await request(app)
      .get('/api/v1/curriculum/classes?includeInactive=true')
      .set('Authorization', bearer(studentToken));

    expect(res.status).toBe(403);
    expect(res.body.error.message).toBe('Forbidden');
  });

  itDb('staff includeInactive=true lists inactive classes alongside active ones', async () => {
    const res = await request(app)
      .get('/api/v1/curriculum/classes?includeInactive=true&limit=100')
      .set('Authorization', bearer(staffToken));

    expect(res.status).toBe(200);
    expect(res.body.data.total).toBe(4);
    const oldClass = res.body.data.items.find((i: { name: string }) => i.name === 'Old Class');
    expect(oldClass).toBeDefined();
    expect(oldClass.isActive).toBe(false);
  });

  itDb('admin includeInactive=true also sees inactive records', async () => {
    const res = await request(app)
      .get('/api/v1/curriculum/classes?includeInactive=true')
      .set('Authorization', bearer(adminToken));

    expect(res.status).toBe(200);
    expect(names(res.body.data.items)).toContain('Old Class');
  });

  itDb('includeInactive=false by a student behaves exactly like the default public read', async () => {
    const res = await request(app)
      .get('/api/v1/curriculum/classes?includeInactive=false')
      .set('Authorization', bearer(studentToken));

    expect(res.status).toBe(200);
    expect(names(res.body.data.items)).not.toContain('Old Class');
    expect(res.body.data.total).toBe(3);
  });

  itDb('rejects any other includeInactive value with 400', async () => {
    const res = await request(app).get('/api/v1/curriculum/classes?includeInactive=banana');

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('includeInactive must be a boolean');
  });

  itDb('staff includeInactive lists inactive children of an active parent', async () => {
    const res = await request(app)
      .get(`/api/v1/curriculum/classes/${fx.class6}/curriculum-versions?includeInactive=true`)
      .set('Authorization', bearer(staffToken));

    expect(res.status).toBe(200);
    expect(names(res.body.data.items).sort()).toEqual(['2025 Version', 'Old Version']);
  });

  itDb('staff includeInactive lists children of an INACTIVE parent (exists-only check)', async () => {
    const res = await request(app)
      .get(`/api/v1/curriculum/classes/${fx.oldClass}/curriculum-versions?includeInactive=true`)
      .set('Authorization', bearer(staffToken));

    expect(res.status).toBe(200);
    expect(names(res.body.data.items)).toEqual(['Legacy Version']);
  });

  itDb('the same nested read without the flag still 404s an inactive parent publicly', async () => {
    const res = await request(app).get(
      `/api/v1/curriculum/classes/${fx.oldClass}/curriculum-versions`
    );

    expect(res.status).toBe(404);
    expect(res.body.error.message).toBe('Class not found');
  });

  itDb('staff includeInactive works on subjects, chapters and topics lists', async () => {
    const subjects = await request(app)
      .get(`/api/v1/curriculum/subjects?classId=${fx.class6}&curriculumVersionId=${fx.v6}&includeInactive=true`)
      .set('Authorization', bearer(staffToken));
    expect(subjects.status).toBe(200);
    expect(names(subjects.body.data.items).sort()).toEqual([
      'Math',
      'Physics',
      'Retired Subject',
    ]);

    const chapters = await request(app)
      .get(`/api/v1/curriculum/subjects/${fx.math}/chapters?includeInactive=true`)
      .set('Authorization', bearer(staffToken));
    expect(chapters.status).toBe(200);
    expect(names(chapters.body.data.items).sort()).toEqual(['Algebra', 'Geometry', 'Old Chapter']);

    const topics = await request(app)
      .get(`/api/v1/curriculum/chapters/${fx.algebra}/topics?includeInactive=true`)
      .set('Authorization', bearer(staffToken));
    expect(topics.status).toBe(200);
    expect(names(topics.body.data.items).sort()).toEqual([
      'Linear Equations',
      'Old Topic',
      'Quadratics',
    ]);
  });
});

describe('parent-child relationships', () => {
  itDb('rejects a curriculum version of a different class with 404 (no cross-class leakage)', async () => {
    const res = await request(app).get(
      `/api/v1/curriculum/subjects?classId=${fx.class6}&curriculumVersionId=${fx.v7}`
    );

    expect(res.status).toBe(404);
    expect(res.body.error.message).toBe('Curriculum version not found');
  });

  itDb('lists only the requested version’s subjects', async () => {
    const res = await request(app).get(
      `/api/v1/curriculum/subjects?classId=${fx.class6}&curriculumVersionId=${fx.v6}`
    );

    expect(res.status).toBe(200);
    expect(names(res.body.data.items)).toEqual(['Math', 'Physics']);
    expect(res.body.data.items.some((i: { id: string }) => i.id === fx.retiredSubject)).toBe(false);
  });

  itDb('lists only the requested subject’s chapters', async () => {
    const res = await request(app).get(`/api/v1/curriculum/subjects/${fx.math}/chapters`);

    expect(res.status).toBe(200);
    expect(names(res.body.data.items)).toEqual(['Algebra', 'Geometry']);
    expect(res.body.data.items.some((i: { id: string }) => i.id === fx.oldChapter)).toBe(false);
  });

  itDb('lists only the requested chapter’s topics', async () => {
    const res = await request(app).get(`/api/v1/curriculum/chapters/${fx.algebra}/topics`);

    expect(res.status).toBe(200);
    expect(names(res.body.data.items)).toEqual(['Linear Equations', 'Quadratics']);
    expect(res.body.data.items.some((i: { id: string }) => i.id === fx.oldTopic)).toBe(false);
  });
});

describe('invalid or inactive parent rejection on writes', () => {
  itDb('create under a nonexistent parent → 404 with the parent message', async () => {
    const res = await request(app)
      .post('/api/v1/curriculum/subjects')
      .set('Authorization', bearer(staffToken))
      .send({ curriculumVersionId: 'f'.repeat(24), name: 'Ghost', nameBn: 'x', order: 0 });

    expect(res.status).toBe(404);
    expect(res.body.error.message).toBe('Curriculum version not found');
  });

  itDb('create under an inactive parent → 409 "<Parent> is inactive"', async () => {
    const res = await request(app)
      .post('/api/v1/curriculum/subjects')
      .set('Authorization', bearer(staffToken))
      .send({ curriculumVersionId: fx.oldVersion, name: 'New Subject', nameBn: 'x', order: 0 });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('Curriculum version is inactive');
  });

  itDb('create under an inactive chapter → 409', async () => {
    const res = await request(app)
      .post('/api/v1/curriculum/topics')
      .set('Authorization', bearer(staffToken))
      .send({ chapterId: fx.oldChapter, name: 'New Topic', nameBn: 'x', order: 0 });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('Chapter is inactive');
  });

  itDb('malformed parent id → 400 with a field-specific message', async () => {
    const res = await request(app)
      .post('/api/v1/curriculum/chapters')
      .set('Authorization', bearer(staffToken))
      .send({ subjectId: 'not-an-id', name: 'X', nameBn: 'x', order: 0 });

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('subjectId must be a valid id');
  });
});

describe('duplicate name conflicts (case-insensitive)', () => {
  itDb('exact duplicate class name → 409 with the contract message', async () => {
    const res = await request(app)
      .post('/api/v1/curriculum/classes')
      .set('Authorization', bearer(staffToken))
      .send({ name: 'Class 6', nameBn: 'ষষ্ঠ', order: 5 });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('A class with this name already exists');
  });

  itDb('case-variant duplicate class name → 409 (collation pre-check)', async () => {
    const res = await request(app)
      .post('/api/v1/curriculum/classes')
      .set('Authorization', bearer(staffToken))
      .send({ name: 'CLASS 6', nameBn: 'ষষ্ঠ', order: 5 });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('A class with this name already exists');
  });

  itDb('the unique index itself rejects case variants with duplicate-key 11000', async () => {
    await expect(
      Class.create({ name: 'cLaSs 6', nameBn: 'ষষ্ঠ', order: 5 })
    ).rejects.toMatchObject({ code: 11000 });
  });

  itDb('PATCH rename to a case-variant of another class → 409', async () => {
    const res = await request(app)
      .patch(`/api/v1/curriculum/classes/${fx.class6}`)
      .set('Authorization', bearer(staffToken))
      .send({ name: 'CLASS 7' });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe('A class with this name already exists');
  });

  itDb('PATCH renaming to the record’s own name (any case) succeeds — self-exclusion', async () => {
    const same = await request(app)
      .patch(`/api/v1/curriculum/classes/${fx.class6}`)
      .set('Authorization', bearer(staffToken))
      .send({ name: 'Class 6' });
    expect(same.status).toBe(200);

    const variant = await request(app)
      .patch(`/api/v1/curriculum/classes/${fx.class6}`)
      .set('Authorization', bearer(staffToken))
      .send({ name: 'CLASS 6' });
    expect(variant.status).toBe(200);
    expect(variant.body.data.name).toBe('CLASS 6');
  });

  itDb('duplicate subject name within one version → 409, but the same name in another version is allowed', async () => {
    const duplicate = await request(app)
      .post('/api/v1/curriculum/subjects')
      .set('Authorization', bearer(staffToken))
      .send({ curriculumVersionId: fx.v6, name: 'MATH', nameBn: 'গণিত', order: 7 });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error.message).toBe(
      'A subject with this name already exists for this curriculum version'
    );

    const otherScope = await request(app)
      .post('/api/v1/curriculum/subjects')
      .set('Authorization', bearer(staffToken))
      .send({ curriculumVersionId: fx.v6, name: 'Bangla', nameBn: 'বাংলা', order: 7 });
    expect(otherScope.status).toBe(201);

    const otherScopeSameName = await request(app)
      .post('/api/v1/curriculum/subjects')
      .set('Authorization', bearer(staffToken))
      .send({ curriculumVersionId: fx.v7, name: 'Bangla', nameBn: 'বাংলা', order: 7 });
    expect(otherScopeSameName.status).toBe(201);
  });

  itDb('PATCH case-variant subject rename within the same version → 409', async () => {
    const res = await request(app)
      .patch(`/api/v1/curriculum/subjects/${fx.math}`)
      .set('Authorization', bearer(staffToken))
      .send({ name: 'PHYSICS' });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toBe(
      'A subject with this name already exists for this curriculum version'
    );
  });
});

describe('recovery: deactivation and reactivation through PATCH', () => {
  itDb('staff can reactivate an inactive class and it reappears publicly', async () => {
    const res = await request(app)
      .patch(`/api/v1/curriculum/classes/${fx.oldClass}`)
      .set('Authorization', bearer(staffToken))
      .send({ isActive: true });

    expect(res.status).toBe(200);
    expect(res.body.data.isActive).toBe(true);

    const publicList = await request(app).get('/api/v1/curriculum/classes?limit=100');
    expect(names(publicList.body.data.items)).toContain('Old Class');
  });

  itDb('staff can deactivate a class; it disappears publicly but staff can still see it', async () => {
    const patch = await request(app)
      .patch(`/api/v1/curriculum/classes/${fx.class8}`)
      .set('Authorization', bearer(staffToken))
      .send({ isActive: false });
    expect(patch.status).toBe(200);
    expect(patch.body.data.isActive).toBe(false);

    const publicList = await request(app).get('/api/v1/curriculum/classes?limit=100');
    expect(names(publicList.body.data.items)).not.toContain('Class 8');

    const staffList = await request(app)
      .get('/api/v1/curriculum/classes?includeInactive=true&limit=100')
      .set('Authorization', bearer(staffToken));
    const seen = staffList.body.data.items.find((i: { name: string }) => i.name === 'Class 8');
    expect(seen).toBeDefined();
    expect(seen.isActive).toBe(false);
  });

  itDb('PATCH on a nonexistent id → 404', async () => {
    const res = await request(app)
      .patch('/api/v1/curriculum/classes/111111111111111111111111')
      .set('Authorization', bearer(staffToken))
      .send({ isActive: false });

    expect(res.status).toBe(404);
    expect(res.body.error.message).toBe('Class not found');
  });
});

describe('pagination and ordering', () => {
  itDb('GET /classes pages through active records in { order, _id } order', async () => {
    const page1 = await request(app).get('/api/v1/curriculum/classes?page=1&limit=2');

    expect(page1.status).toBe(200);
    expect(names(page1.body.data.items)).toEqual(['Class 7', 'Class 6']);
    expect(page1.body.data).toMatchObject({ page: 1, limit: 2, total: 3, totalPages: 2 });

    const page2 = await request(app).get('/api/v1/curriculum/classes?page=2&limit=2');

    expect(names(page2.body.data.items)).toEqual(['Class 8']);
    expect(page2.body.data).toMatchObject({ page: 2, limit: 2, total: 3, totalPages: 2 });
  });

  itDb('includeInactive pagination counts inactive records too', async () => {
    const res = await request(app)
      .get('/api/v1/curriculum/classes?includeInactive=true&page=2&limit=3')
      .set('Authorization', bearer(staffToken));

    expect(res.status).toBe(200);
    expect(names(res.body.data.items)).toEqual(['Old Class']);
    expect(res.body.data).toMatchObject({ page: 2, limit: 3, total: 4, totalPages: 2 });
  });

  itDb('an empty collection reports total 0 and totalPages 0', async () => {
    await Class.deleteMany({});

    const res = await request(app).get('/api/v1/curriculum/classes');

    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ items: [], total: 0, totalPages: 0 });
  });

  itDb('a page beyond the end returns empty items but keeps the totals', async () => {
    const res = await request(app).get('/api/v1/curriculum/classes?page=5&limit=20');

    expect(res.status).toBe(200);
    expect(res.body.data.items).toEqual([]);
    expect(res.body.data).toMatchObject({ total: 3, totalPages: 1 });
  });

  itDb('pagination query validation still applies (page=0 → 400)', async () => {
    const res = await request(app).get('/api/v1/curriculum/classes?page=0');

    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe('page must be at least 1');
  });
});
