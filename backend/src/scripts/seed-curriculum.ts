/**
 * Owner-run curriculum seed: Classes 6-12, one curriculum version per class.
 *
 * SAFETY CONTRACT
 * - Idempotent: safe to run more than once. Existing records are detected by
 *   (case-insensitive) name and SKIPPED — never modified, never reactivated,
 *   never deleted. Missing records are created with isActive: true.
 * - Subjects, chapters and topics are NOT touched (verified NCTB data only,
 *   added separately later).
 * - No connection is opened until the target is confirmed: run with
 *   `--dry-run` to only print the proposed records (no DB access at all), or
 *   confirm by typing the exact target database name
 *   (or set SEED_CONFIRM_DB=<db name> for non-interactive owner runs).
 * - The MongoDB connection string is never printed; logs show only the
 *   database name and host from the URI.
 *
 * RUN (from the backend/ directory; MONGODB_URI from backend/.env or the
 * shell environment — shell values win over .env):
 *   pnpm exec tsx src/scripts/seed-curriculum.ts --dry-run   # review only
 *   pnpm exec tsx src/scripts/seed-curriculum.ts             # asks to confirm
 *
 * Exit codes: 0 = success (or dry-run), 1 = aborted/failed (nothing written
 * unless the log says otherwise).
 */
import { createInterface } from 'node:readline/promises';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Class } from '../modules/curriculum/class.model';
import { CurriculumVersion } from '../modules/curriculum/curriculum-version.model';
import { NAME_COLLATION } from '../modules/curriculum/name-collation';

/** REVIEW BEFORE ANY PRODUCTION RUN: the single version created per class. */
const CURRICULUM_VERSION = {
  name: 'NCTB 2026',
  nameBn: 'এনসিটিবি ২০২৬',
  order: 1,
} as const;

interface ClassSeed {
  name: string;
  nameBn: string;
  order: number;
}

/** REVIEW BEFORE ANY PRODUCTION RUN: exact proposed class records. */
const CLASSES: readonly ClassSeed[] = [
  { name: 'Class 6', nameBn: '৬ষ্ঠ শ্রেণি', order: 6 },
  { name: 'Class 7', nameBn: '৭ম শ্রেণি', order: 7 },
  { name: 'Class 8', nameBn: '৮ম শ্রেণি', order: 8 },
  { name: 'Class 9', nameBn: '৯ম শ্রেণি', order: 9 },
  { name: 'Class 10', nameBn: '১০ম শ্রেণি', order: 10 },
  { name: 'Class 11', nameBn: '১১শ শ্রেণি', order: 11 },
  { name: 'Class 12', nameBn: '১২শ শ্রেণি', order: 12 },
];

interface DbTarget {
  dbName: string;
  host: string;
}

function parseTarget(uri: string): DbTarget | null {
  let url: URL;
  try {
    url = new URL(uri);
  } catch {
    return null;
  }
  if (url.protocol !== 'mongodb:' && url.protocol !== 'mongodb+srv:') {
    return null;
  }
  const dbName = decodeURIComponent(url.pathname.replace(/^\/+/, '')).trim();
  if (dbName === '') {
    return null;
  }
  // url.host never contains credentials; username/password are excluded.
  return { dbName, host: url.host };
}

/** Remove the connection string (and any password) from log text. */
function redact(text: string, uri: string): string {
  let out = text.split(uri).join('[redacted-connection-string]');
  try {
    const password = new URL(uri).password;
    if (password !== '') {
      out = out.split(password).join('[redacted]');
    }
  } catch {
    // URI already validated by parseTarget before this is used on errors.
  }
  return out;
}

function printProposedRecords(): void {
  console.log('Proposed records (create-only; existing records are skipped):');
  for (const cls of CLASSES) {
    console.log(
      `  Class: name="${cls.name}" nameBn="${cls.nameBn}" order=${cls.order} isActive=true`
    );
    console.log(
      `    -> Version: name="${CURRICULUM_VERSION.name}" nameBn="${CURRICULUM_VERSION.nameBn}" order=${CURRICULUM_VERSION.order} isActive=true`
    );
  }
}

async function confirmTarget(target: DbTarget): Promise<boolean> {
  const envConfirm = process.env.SEED_CONFIRM_DB?.trim();
  if (envConfirm !== undefined && envConfirm !== '') {
    return envConfirm === target.dbName;
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question(
      `Type the database name "${target.dbName}" to confirm seeding it: `
    );
    return answer.trim() === target.dbName;
  } finally {
    rl.close();
  }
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

  const dryRun = process.argv.includes('--dry-run');
  printProposedRecords();
  if (dryRun) {
    console.log('Dry run: no database connection, no writes.');
    return 0;
  }

  const uri = process.env.MONGODB_URI?.trim() ?? '';
  if (uri === '') {
    console.error(
      'Aborted: MONGODB_URI is not set (backend/.env or shell environment). Nothing written.'
    );
    return 1;
  }

  const target = parseTarget(uri);
  if (target === null) {
    console.error(
      'Aborted: MONGODB_URI is not a valid mongodb:// or mongodb+srv:// URI with a database name. Nothing written.'
    );
    return 1;
  }

  console.log(`Target database: name="${target.dbName}" host="${target.host}"`);
  const confirmed = await confirmTarget(target);
  if (!confirmed) {
    console.error(
      'Aborted: confirmation did not match the target database name. Nothing written.'
    );
    return 1;
  }

  let createdClasses = 0;
  let skippedClasses = 0;
  let createdVersions = 0;
  let skippedVersions = 0;

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });

    for (const spec of CLASSES) {
      let cls = await Class.findOne({ name: spec.name }).collation(NAME_COLLATION);
      if (cls === null) {
        try {
          cls = await Class.create({ ...spec, isActive: true });
          createdClasses += 1;
          console.log(`created class: "${spec.name}"`);
        } catch (error) {
          if (!isDuplicateKey(error)) throw error;
          // Concurrent/duplicate run created it first: treat as existing.
          cls = await Class.findOne({ name: spec.name }).collation(NAME_COLLATION);
          console.log(`exists (skipped): class "${spec.name}"`);
        }
      } else {
        console.log(`exists (skipped): class "${spec.name}"`);
      }
      if (cls === null) {
        throw new Error(`Class "${spec.name}" could not be read after create`);
      }
      if (!cls.isActive) {
        console.log(
          `WARNING: class "${spec.name}" exists but is inactive — left untouched; no version created. Activate deliberately via the admin API if intended.`
        );
        continue;
      }

      const existingVersion = await CurriculumVersion.findOne({
        class: cls._id,
        name: CURRICULUM_VERSION.name,
      }).collation(NAME_COLLATION);
      if (existingVersion !== null) {
        skippedVersions += 1;
        console.log(
          `exists (skipped): version "${CURRICULUM_VERSION.name}" for "${spec.name}"`
        );
        continue;
      }
      try {
        await CurriculumVersion.create({
          class: cls._id,
          ...CURRICULUM_VERSION,
          isActive: true,
        });
        createdVersions += 1;
        console.log(
          `created version: "${CURRICULUM_VERSION.name}" for "${spec.name}"`
        );
      } catch (error) {
        if (!isDuplicateKey(error)) throw error;
        skippedVersions += 1;
        console.log(
          `exists (skipped): version "${CURRICULUM_VERSION.name}" for "${spec.name}"`
        );
      }
    }
    // skippedClasses is informational; recompute from totals for the summary.
    skippedClasses = CLASSES.length - createdClasses;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Seed failed: ${redact(message, uri)}`);
    return 1;
  } finally {
    await mongoose.disconnect().catch(() => undefined);
  }

  console.log(
    `Done. Classes created=${createdClasses} skipped=${skippedClasses}; ` +
      `versions created=${createdVersions} skipped=${skippedVersions}.`
  );
  return 0;
}

main()
  .then((code) => process.exit(code))
  .catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Seed failed: ${message}`);
    process.exit(1);
  });
