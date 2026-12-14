/**
 * Owner-run cleanup for the demo seed (seed-demo-student.ts).
 *
 * Removes ONLY records created by the demo seed, scoped by exact demo names
 * under the demo class/version chain, child-first
 * (topics → chapters → subjects → version). The demo Class record itself is
 * intentionally left in place (it may be reused later; drop the whole test
 * database to purge everything). The demo student account is NEVER deleted;
 * its onboarding fields are reset only if they still point at the demo
 * class/version, and password/auth fields are never touched.
 *
 * SAFETY (see demo-db-guard.ts — all checks run before connecting):
 * DEMO_SEED_MONGODB_URI only, database name must contain "test",
 * production-credential reuse rejected, explicit confirmation via
 * DEMO_CLEANUP_CONFIRM_DB or typing the database name.
 *
 * RUN (from backend/):
 *   pnpm exec tsx src/scripts/cleanup-demo-data.ts --dry-run   # plan only, no DB access
 *   pnpm exec tsx src/scripts/cleanup-demo-data.ts             # asks to confirm, then cleans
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
import { confirmDemoTarget, redactSecrets, requireDemoTarget } from './demo-db-guard';
import {
  DEMO_CLASS,
  DEMO_STUDENT_EMAIL,
  DEMO_SUBJECTS,
  DEMO_VERSION,
} from './demo-data';

const DEMO_SUBJECT_NAMES = DEMO_SUBJECTS.map((s) => s.name);
const DEMO_CHAPTER_NAMES = DEMO_SUBJECTS.flatMap((s) => s.chapters.map((c) => c.name));
const DEMO_TOPIC_NAMES = DEMO_SUBJECTS.flatMap((s) =>
  s.chapters.flatMap((c) => c.topics.map((t) => t.name))
);

function printPlan(): void {
  console.log('Demo cleanup plan (scoped deletes only; demo Class record is kept):');
  console.log(`  Topics: names in [${DEMO_TOPIC_NAMES.join(', ')}] under demo chapters`);
  console.log(`  Chapters: names in [${DEMO_CHAPTER_NAMES.join(', ')}] under demo subjects`);
  console.log(`  Subjects: names in [${DEMO_SUBJECT_NAMES.join(', ')}] under "${DEMO_VERSION.name}"`);
  console.log(`  Version: "${DEMO_VERSION.name}" under "${DEMO_CLASS.name}"`);
  console.log(
    `  Student ${DEMO_STUDENT_EMAIL}: onboarding fields reset ONLY if still pointing at the demo class/version. Account never deleted.`
  );
}

async function main(): Promise<number> {
  dotenv.config();

  printPlan();
  if (process.argv.includes('--dry-run')) {
    console.log('Dry run: no database connection, no writes.');
    return 0;
  }

  const checked = requireDemoTarget();
  if (!checked.ok) {
    console.error(checked.error);
    return 1;
  }
  const { uri, target } = checked;
  console.log(`Target database: name="${target.dbName}" host="${target.host}"`);

  const confirmed = await confirmDemoTarget(
    target,
    'DEMO_CLEANUP_CONFIRM_DB',
    'cleaning demo data from'
  );
  if (!confirmed) {
    console.error('Aborted: confirmation did not match the target database name. Nothing written.');
    return 1;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });

    const cls = await Class.findOne({ name: DEMO_CLASS.name }).collation(NAME_COLLATION);
    if (cls === null) {
      console.log(`Nothing to clean: demo class "${DEMO_CLASS.name}" not found in this database.`);
      return 0;
    }

    const version = await CurriculumVersion.findOne({
      class: cls._id,
      name: DEMO_VERSION.name,
    }).collation(NAME_COLLATION);

    let deletedTopics = 0;
    let deletedChapters = 0;
    let deletedSubjects = 0;
    let deletedVersions = 0;

    if (version !== null) {
      const subjects = await Subject.find({
        curriculumVersion: version._id,
        name: { $in: DEMO_SUBJECT_NAMES },
      }).collation(NAME_COLLATION);
      const subjectIds = subjects.map((s) => s._id);

      const chapters =
        subjectIds.length > 0
          ? await Chapter.find({
              subject: { $in: subjectIds },
              name: { $in: DEMO_CHAPTER_NAMES },
            }).collation(NAME_COLLATION)
          : [];
      const chapterIds = chapters.map((c) => c._id);

      const topics =
        chapterIds.length > 0
          ? await Topic.find({
              chapter: { $in: chapterIds },
              name: { $in: DEMO_TOPIC_NAMES },
            }).collation(NAME_COLLATION)
          : [];
      const topicIds = topics.map((t) => t._id);

      if (topicIds.length > 0) {
        deletedTopics = (await Topic.deleteMany({ _id: { $in: topicIds } })).deletedCount ?? 0;
      }
      if (chapterIds.length > 0) {
        deletedChapters = (await Chapter.deleteMany({ _id: { $in: chapterIds } })).deletedCount ?? 0;
      }
      if (subjectIds.length > 0) {
        deletedSubjects = (await Subject.deleteMany({ _id: { $in: subjectIds } })).deletedCount ?? 0;
      }
      deletedVersions = (await CurriculumVersion.deleteMany({ _id: version._id })).deletedCount ?? 0;
    } else {
      console.log(`Demo version "${DEMO_VERSION.name}" not found (already cleaned or never seeded).`);
    }

    // Student: reset onboarding only (never delete the account, never
    // touch auth fields — passwordHash is select:false and unloaded here).
    const student = await User.findOne({ email: DEMO_STUDENT_EMAIL });
    if (student === null) {
      console.log(`Student ${DEMO_STUDENT_EMAIL} not found in this database; no profile reset needed.`);
    } else if (
      (student.class && String(student.class) === String(cls._id)) ||
      (version !== null &&
        student.curriculumVersion &&
        String(student.curriculumVersion) === String(version._id))
    ) {
      student.class = null;
      student.curriculumVersion = null;
      student.goalIds = [];
      student.dailyMinutes = null;
      student.examName = null;
      student.examYear = null;
      student.examDate = null;
      student.targetGpa = null;
      student.onboardingCompleted = false;
      student.onboardingCompletedAt = null;
      await student.save();
      console.log(`reset demo onboarding for student ${DEMO_STUDENT_EMAIL} (account kept)`);
    } else {
      console.log('Student onboarding does not point at demo records; left untouched.');
    }

    console.log(
      `Done. Deleted: topics=${deletedTopics} chapters=${deletedChapters} ` +
        `subjects=${deletedSubjects} versions=${deletedVersions}. Demo class "${DEMO_CLASS.name}" kept.`
    );
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Demo cleanup failed: ${redactSecrets(message, uri)}`);
    return 1;
  } finally {
    await mongoose.disconnect().catch(() => undefined);
  }
}

main()
  .then((code) => process.exit(code))
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Demo cleanup failed: ${message}`);
    process.exit(1);
  });
