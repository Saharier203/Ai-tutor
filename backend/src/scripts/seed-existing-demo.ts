/**
 * Owner-approved EXISTING-DATABASE demo seed (exception to the isolated
 * test-DB rule — see docs/TEST_DATABASE_SETUP.md "Existing-database mode").
 *
 * Seeds the same demo records as seed-demo-student.ts (Class 9 → NCTB 2026 →
 * Mathematics/Physics/Chemistry → Demo chapters/topics, plus demo onboarding
 * for ss@gmail.com) but into the EXISTING application database "biswasit".
 * Create-only and idempotent: existing records are skipped, never modified,
 * reactivated, or deleted; no collections are dropped; exam/result/
 * notification/subscription records are NOT created (no such backend
 * modules exist).
 *
 * SAFETY (see existing-db-guard.ts — all checks run before connecting):
 * - Reads EXISTING_DB_DEMO_URI only (local git-ignored
 *   backend/.env.demo-existing via DOTENV_CONFIG_PATH); never falls back
 *   to MONGODB_URI / backend/.env.
 * - Parsed database name must be EXACTLY "biswasit"; after connecting, the
 *   live connection name is verified again before any write.
 * - Operator confirms by typing "biswasit" (or EXISTING_DB_CONFIRM_DB).
 * - Student must already exist (never created here); its
 *   password/auth fields are never read for writing or modified;
 *   onboarding is applied ONLY when currently untouched (or already demo).
 * - On this machine use a DIRECT-HOST URI (mongodb://…@host1,host2,host3/
 *   biswasit?replicaSet=…&authSource=admin&tls=true): Node SRV resolution
 *   fails here with EBADRESP. The URI lives only in the local env file.
 *
 * RUN (from backend/, after owner approval):
 *   $env:DOTENV_CONFIG_PATH = ".env.demo-existing"
 *   pnpm exec tsx src/scripts/seed-existing-demo.ts --dry-run   # plan only, no DB access
 *   pnpm exec tsx src/scripts/seed-existing-demo.ts             # type: biswasit
 *
 * Exit codes: 0 = success/dry-run, 1 = aborted/failed.
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Chapter } from '../modules/curriculum/chapter.model';
import { Class } from '../modules/curriculum/class.model';
import { CurriculumVersion } from '../modules/curriculum/curriculum-version.model';
import { NAME_COLLATION } from '../modules/curriculum/name-collation';
import { Subject } from '../modules/curriculum/subject.model';
import { Topic } from '../modules/curriculum/topic.model';
import { User } from '../modules/users/user.model';
import {
  EXISTING_DB_NAME,
  confirmExistingTarget,
  redactSecrets,
  requireExistingTarget,
} from './existing-db-guard';
import {
  DEMO_CLASS,
  DEMO_ONBOARDING,
  DEMO_STUDENT_EMAIL,
  DEMO_SUBJECTS,
  DEMO_VERSION,
} from './demo-data';

function printPlan(): void {
  console.log('Existing-DB demo seed plan (create-only; existing records are skipped):');
  console.log(`  Student (must already exist): ${DEMO_STUDENT_EMAIL}`);
  console.log(
    `  Class: "${DEMO_CLASS.name}" / "${DEMO_CLASS.nameBn}" order=${DEMO_CLASS.order}`
  );
  console.log(
    `  Version: "${DEMO_VERSION.name}" / "${DEMO_VERSION.nameBn}" order=${DEMO_VERSION.order}`
  );
  for (const subject of DEMO_SUBJECTS) {
    console.log(`  Subject: "${subject.name}" / "${subject.nameBn}" order=${subject.order}`);
    for (const chapter of subject.chapters) {
      console.log(`    Chapter: "${chapter.name}" / "${chapter.nameBn}" order=${chapter.order}`);
      for (const topic of chapter.topics) {
        console.log(`      Topic: "${topic.name}" / "${topic.nameBn}" order=${topic.order}`);
      }
    }
  }
  console.log(
    `  Onboarding (only if untouched): goals=${DEMO_ONBOARDING.goalIds.join(',')} ` +
      `dailyMinutes=${DEMO_ONBOARDING.dailyMinutes} exam="${DEMO_ONBOARDING.examName}" ` +
      `${DEMO_ONBOARDING.examYear} targetGpa=${DEMO_ONBOARDING.targetGpa}`
  );
}

function isDuplicateKey(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    (error as { code?: unknown }).code === 11000
  );
}

async function main(): Promise<number> {
  dotenv.config();

  printPlan();
  if (process.argv.includes('--dry-run')) {
    console.log('Dry run: no database connection, no writes.');
    return 0;
  }

  const checked = requireExistingTarget();
  if (!checked.ok) {
    console.error(checked.error);
    return 1;
  }
  const { uri, target } = checked;
  console.log(`Target database: name="${target.dbName}" host="${target.host}"`);

  const confirmed = await confirmExistingTarget(target);
  if (!confirmed) {
    console.error('Aborted: confirmation did not match the target database name. Nothing written.');
    return 1;
  }

  const counts = {
    classesCreated: 0,
    versionsCreated: 0,
    subjectsCreated: 0,
    chaptersCreated: 0,
    topicsCreated: 0,
    recordsSkipped: 0,
  };

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 20000 });

    if (mongoose.connection.name !== EXISTING_DB_NAME) {
      console.error(
        `Aborted: connected database is "${mongoose.connection.name}" but expected "${EXISTING_DB_NAME}". Nothing written.`
      );
      return 1;
    }
    console.log(`Connected database verified: "${mongoose.connection.name}"`);

    // Inspection print (read-only) before any write decision.
    const [userCount, classCount, subjectCount] = await Promise.all([
      User.countDocuments({}),
      Class.countDocuments({}),
      Subject.countDocuments({}),
    ]);
    console.log(
      `Existing counts: users=${userCount} classes=${classCount} subjects=${subjectCount}`
    );

    const student = await User.findOne({ email: DEMO_STUDENT_EMAIL });
    if (student === null) {
      console.error(
        `Aborted: demo student ${DEMO_STUDENT_EMAIL} not found in this database. ` +
          'Register it against this backend first (docs/TEST_DATABASE_SETUP.md). Nothing written.'
      );
      return 1;
    }
    console.log(
      `Student found: role=${student.role} completed=${student.onboardingCompleted} ` +
        `hasClass=${Boolean(student.class)} hasVersion=${Boolean(student.curriculumVersion)}`
    );

    const existingClass = await Class.findOne({ name: DEMO_CLASS.name }).collation(NAME_COLLATION);
    const existingVersion =
      existingClass !== null
        ? await CurriculumVersion.findOne({
            class: existingClass._id,
            name: DEMO_VERSION.name,
          }).collation(NAME_COLLATION)
        : null;

    const untouched =
      !student.class &&
      !student.curriculumVersion &&
      !student.onboardingCompleted &&
      (student.goalIds?.length ?? 0) === 0 &&
      (student.dailyMinutes ?? null) === null &&
      !student.examName &&
      (student.examYear ?? null) === null &&
      !student.targetGpa;

    const alreadyDemo =
      existingClass !== null &&
      existingVersion !== null &&
      Boolean(student.class) &&
      String(student.class) === String(existingClass._id) &&
      Boolean(student.curriculumVersion) &&
      String(student.curriculumVersion) === String(existingVersion._id) &&
      student.onboardingCompleted === true &&
      student.dailyMinutes === DEMO_ONBOARDING.dailyMinutes &&
      student.examName === DEMO_ONBOARDING.examName &&
      student.examYear === DEMO_ONBOARDING.examYear &&
      student.targetGpa === DEMO_ONBOARDING.targetGpa &&
      DEMO_ONBOARDING.goalIds.every((goal) => (student.goalIds ?? []).includes(goal)) &&
      (student.goalIds?.length ?? 0) === DEMO_ONBOARDING.goalIds.length;

    if (!untouched && !alreadyDemo) {
      console.error(
        'Aborted: demo student onboarding already contains non-demo values. ' +
          'Refusing to overwrite an existing profile. Nothing written.'
      );
      return 1;
    }

    // Class (create-only).
    let cls = existingClass;
    if (cls === null) {
      try {
        cls = await Class.create({ ...DEMO_CLASS, isActive: true });
        counts.classesCreated += 1;
        console.log(`created class: "${DEMO_CLASS.name}"`);
      } catch (error) {
        if (!isDuplicateKey(error)) throw error;
        cls = await Class.findOne({ name: DEMO_CLASS.name }).collation(NAME_COLLATION);
        counts.recordsSkipped += 1;
        console.log(`exists (skipped): class "${DEMO_CLASS.name}"`);
      }
    } else {
      counts.recordsSkipped += 1;
      console.log(`exists (skipped): class "${DEMO_CLASS.name}"`);
    }
    if (cls === null) throw new Error(`Class "${DEMO_CLASS.name}" could not be read after create`);
    if (!cls.isActive) {
      console.error(
        `Aborted: class "${DEMO_CLASS.name}" exists but is inactive. Left untouched; nothing further written.`
      );
      return 1;
    }

    // Curriculum version (create-only).
    let version = existingVersion;
    if (version === null) {
      try {
        version = await CurriculumVersion.create({
          class: cls._id,
          ...DEMO_VERSION,
          isActive: true,
        });
        counts.versionsCreated += 1;
        console.log(`created version: "${DEMO_VERSION.name}"`);
      } catch (error) {
        if (!isDuplicateKey(error)) throw error;
        version = await CurriculumVersion.findOne({
          class: cls._id,
          name: DEMO_VERSION.name,
        }).collation(NAME_COLLATION);
        counts.recordsSkipped += 1;
        console.log(`exists (skipped): version "${DEMO_VERSION.name}"`);
      }
    } else {
      counts.recordsSkipped += 1;
      console.log(`exists (skipped): version "${DEMO_VERSION.name}"`);
    }
    if (version === null) throw new Error(`Version "${DEMO_VERSION.name}" could not be read after create`);
    if (!version.isActive) {
      console.error(
        `Aborted: version "${DEMO_VERSION.name}" exists but is inactive. Left untouched; nothing further written.`
      );
      return 1;
    }

    // Subjects → chapters → topics (create-only, scoped by parent + name).
    for (const subjectSpec of DEMO_SUBJECTS) {
      let subject = await Subject.findOne({
        curriculumVersion: version._id,
        name: subjectSpec.name,
      }).collation(NAME_COLLATION);
      if (subject === null) {
        try {
          subject = await Subject.create({
            curriculumVersion: version._id,
            name: subjectSpec.name,
            nameBn: subjectSpec.nameBn,
            order: subjectSpec.order,
            isActive: true,
          });
          counts.subjectsCreated += 1;
          console.log(`created subject: "${subjectSpec.name}"`);
        } catch (error) {
          if (!isDuplicateKey(error)) throw error;
          subject = await Subject.findOne({
            curriculumVersion: version._id,
            name: subjectSpec.name,
          }).collation(NAME_COLLATION);
          counts.recordsSkipped += 1;
          console.log(`exists (skipped): subject "${subjectSpec.name}"`);
        }
      } else {
        counts.recordsSkipped += 1;
        console.log(`exists (skipped): subject "${subjectSpec.name}"`);
      }
      if (subject === null) throw new Error(`Subject "${subjectSpec.name}" could not be read after create`);

      for (const chapterSpec of subjectSpec.chapters) {
        let chapter = await Chapter.findOne({
          subject: subject._id,
          name: chapterSpec.name,
        }).collation(NAME_COLLATION);
        if (chapter === null) {
          try {
            chapter = await Chapter.create({
              subject: subject._id,
              name: chapterSpec.name,
              nameBn: chapterSpec.nameBn,
              order: chapterSpec.order,
              isActive: true,
            });
            counts.chaptersCreated += 1;
            console.log(`created chapter: "${chapterSpec.name}"`);
          } catch (error) {
            if (!isDuplicateKey(error)) throw error;
            chapter = await Chapter.findOne({
              subject: subject._id,
              name: chapterSpec.name,
            }).collation(NAME_COLLATION);
            counts.recordsSkipped += 1;
            console.log(`exists (skipped): chapter "${chapterSpec.name}"`);
          }
        } else {
          counts.recordsSkipped += 1;
          console.log(`exists (skipped): chapter "${chapterSpec.name}"`);
        }
        if (chapter === null) throw new Error(`Chapter "${chapterSpec.name}" could not be read after create`);

        for (const topicSpec of chapterSpec.topics) {
          const existingTopic = await Topic.findOne({
            chapter: chapter._id,
            name: topicSpec.name,
          }).collation(NAME_COLLATION);
          if (existingTopic !== null) {
            counts.recordsSkipped += 1;
            console.log(`exists (skipped): topic "${topicSpec.name}"`);
            continue;
          }
          try {
            await Topic.create({
              chapter: chapter._id,
              name: topicSpec.name,
              nameBn: topicSpec.nameBn,
              order: topicSpec.order,
              isActive: true,
            });
            counts.topicsCreated += 1;
            console.log(`created topic: "${topicSpec.name}"`);
          } catch (error) {
            if (!isDuplicateKey(error)) throw error;
            counts.recordsSkipped += 1;
            console.log(`exists (skipped): topic "${topicSpec.name}"`);
          }
        }
      }
    }

    // Student onboarding: applied only when untouched (checked above).
    if (untouched) {
      student.class = cls._id;
      student.curriculumVersion = version._id;
      student.goalIds = [...DEMO_ONBOARDING.goalIds];
      student.dailyMinutes = DEMO_ONBOARDING.dailyMinutes;
      student.examName = DEMO_ONBOARDING.examName;
      student.examYear = DEMO_ONBOARDING.examYear;
      student.examDate = null;
      student.targetGpa = DEMO_ONBOARDING.targetGpa;
      student.onboardingCompleted = true;
      student.onboardingCompletedAt = new Date();
      await student.save();
      console.log(`applied demo onboarding to student ${DEMO_STUDENT_EMAIL}`);
    } else {
      console.log('student onboarding already matches demo values (skipped)');
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Existing-db demo seed failed: ${redactSecrets(message, uri)}`);
    return 1;
  } finally {
    await mongoose.disconnect().catch(() => undefined);
  }

  console.log(
    `Done. Created: classes=${counts.classesCreated} versions=${counts.versionsCreated} ` +
      `subjects=${counts.subjectsCreated} chapters=${counts.chaptersCreated} topics=${counts.topicsCreated}; ` +
      `skipped(exists)=${counts.recordsSkipped}.`
  );
  return 0;
}

main()
  .then((code) => process.exit(code))
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Existing-db demo seed failed: ${message}`);
    process.exit(1);
  });
