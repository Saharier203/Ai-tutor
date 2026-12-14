/**
 * Safety guard for the existing-database demo seed (seed-existing-demo.ts).
 *
 * This is the deliberate, owner-approved EXCEPTION to the isolated-test-DB
 * rule (see docs/TEST_DATABASE_SETUP.md): the owner directed seeding demo
 * records into the existing application database. Because that database is
 * NOT disposable, the guard is stricter in a different way:
 *
 *  1. Reads EXISTING_DB_DEMO_URI only — never MONGODB_URI, never any
 *     fallback. The URI lives in a git-ignored local file
 *     (backend/.env.demo-existing, loaded via DOTENV_CONFIG_PATH).
 *  2. The parsed database name must be EXACTLY "biswasit" (the
 *     owner-confirmed application database name, 2026-12-14). Any other
 *     database — production-like, test, or typo — is rejected.
 *  3. The operator confirms by typing the exact database name (or setting
 *     EXISTING_DB_CONFIRM_DB=biswasit) BEFORE any connection is opened.
 *  4. Connection strings/passwords are never printed (host + DB name only;
 *     errors redacted).
 *
 * After connecting, the seed script additionally verifies
 * mongoose.connection.name === "biswasit" before writing anything.
 */
import { createInterface } from 'node:readline/promises';

export const EXISTING_DB_NAME = 'biswasit';

export interface ExistingDbTarget {
  dbName: string;
  host: string;
}

export type ExistingTargetResult =
  | { ok: true; uri: string; target: ExistingDbTarget }
  | { ok: false; error: string };

/**
 * Manual URI split (no WHATWG URL): direct-host MongoDB URIs contain a
 * comma-separated host list, which `new URL()` rejects. Extracts only the
 * protocol, host list, and database name — never credentials.
 */
function parseMongoUri(uri: string): { dbName: string; host: string; protocol: string } | null {
  const scheme = /^mongodb(?:\+srv)?:\/\//.exec(uri);
  if (scheme === null) return null;
  const rest = uri.slice(scheme[0].length);
  const slash = rest.indexOf('/');
  const authority = slash >= 0 ? rest.slice(0, slash) : rest;
  const path = slash >= 0 ? rest.slice(slash + 1) : '';
  const at = authority.lastIndexOf('@');
  const host = at >= 0 ? authority.slice(at + 1) : authority;
  let dbName = path.split('?')[0].split('/')[0];
  try {
    dbName = decodeURIComponent(dbName);
  } catch {
    return null;
  }
  return {
    dbName: dbName.trim(),
    host,
    protocol: scheme[0].slice(0, -3) + ':',
  };
}

/** Remove the connection string (and any password) from log text. */
export function redactSecrets(text: string, uri: string): string {
  let out = text.split(uri).join('[redacted-connection-string]');
  try {
    const password = new URL(uri).password;
    if (password !== '') {
      out = out.split(password).join('[redacted]');
    }
  } catch {
    // URI was already validated before this is used on runtime errors.
  }
  return out;
}

export function requireExistingTarget(): ExistingTargetResult {
  const uri = process.env.EXISTING_DB_DEMO_URI?.trim() ?? '';
  if (uri === '') {
    return {
      ok: false,
      error:
        'EXISTING_DB_DEMO_URI is not set. Refusing to fall back to MONGODB_URI. Nothing written.',
    };
  }

  const parsed = parseMongoUri(uri);
  if (parsed === null) {
    return { ok: false, error: 'Aborted: EXISTING_DB_DEMO_URI is not a parseable URI. Nothing written.' };
  }
  if (parsed.protocol !== 'mongodb:' && parsed.protocol !== 'mongodb+srv:') {
    return {
      ok: false,
      error: `Aborted: EXISTING_DB_DEMO_URI must use mongodb:// or mongodb+srv:// (got "${parsed.protocol}"). Nothing written.`,
    };
  }
  if (parsed.dbName !== EXISTING_DB_NAME) {
    return {
      ok: false,
      error:
        `Aborted: existing-db demo mode targets exactly the database "${EXISTING_DB_NAME}" ` +
        `(got "${parsed.dbName === '' ? '<none>' : parsed.dbName}"). Nothing written.`,
    };
  }

  return { ok: true, uri, target: { dbName: parsed.dbName, host: parsed.host } };
}

export async function confirmExistingTarget(target: ExistingDbTarget): Promise<boolean> {
  const envConfirm = process.env.EXISTING_DB_CONFIRM_DB?.trim();
  if (envConfirm !== undefined && envConfirm !== '') {
    return envConfirm === EXISTING_DB_NAME;
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question(
      `Type the database name "${target.dbName}" to confirm seeding demo data into the EXISTING application database: `
    );
    return answer.trim() === EXISTING_DB_NAME;
  } finally {
    rl.close();
  }
}
