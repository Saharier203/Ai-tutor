/**
 * Safety guard shared by the demo seed / cleanup scripts.
 *
 * A demo script may connect ONLY when every check below passes, and every
 * check runs BEFORE any connection is opened:
 *  1. DEMO_SEED_MONGODB_URI is set explicitly (this module never falls back
 *     to MONGODB_URI, so the production connection string in backend/.env
 *     can never be picked up by accident).
 *  2. The URI parses, uses mongodb:// or mongodb+srv://, has an explicit
 *     database name, and that name contains "test" (same rule as the test
 *     suites' guard in tests/helpers/mongodb-guard.ts).
 *  3. The demo credentials are not the production credentials: if
 *     MONGODB_URI is present in the environment, a demo URI with the same
 *     host AND same username is rejected.
 *  4. The operator confirms the exact target database name — interactively
 *     by typing it, or non-interactively via the script-specific env var
 *     (DEMO_SEED_CONFIRM_DB / DEMO_CLEANUP_CONFIRM_DB).
 *
 * Logs only ever show the database name and host. Connection strings and
 * passwords are redacted from every message.
 */
import { createInterface } from 'node:readline/promises';

export interface DemoDbTarget {
  dbName: string;
  host: string;
  username: string;
}

export type DemoTargetResult =
  | { ok: true; uri: string; target: DemoDbTarget }
  | { ok: false; error: string };

function parseMongoUri(uri: string): { dbName: string; host: string; username: string; protocol: string } | null {
  let url: URL;
  try {
    url = new URL(uri);
  } catch {
    return null;
  }
  return {
    dbName: decodeURIComponent(url.pathname.replace(/^\/+/, '')).trim(),
    host: url.host,
    username: url.username,
    protocol: url.protocol,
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

/**
 * Validate DEMO_SEED_MONGODB_URI against all pre-connection rules.
 * Reads MONGODB_URI only to REJECT production credential reuse; the demo
 * scripts never connect with it.
 */
export function requireDemoTarget(): DemoTargetResult {
  const uri = process.env.DEMO_SEED_MONGODB_URI?.trim() ?? '';
  if (uri === '') {
    return {
      ok: false,
      error:
        'DEMO_SEED_MONGODB_URI is not set. Refusing to fall back to MONGODB_URI. Nothing written.',
    };
  }

  const parsed = parseMongoUri(uri);
  if (parsed === null) {
    return { ok: false, error: 'Aborted: DEMO_SEED_MONGODB_URI is not a parseable URI. Nothing written.' };
  }
  if (parsed.protocol !== 'mongodb:' && parsed.protocol !== 'mongodb+srv:') {
    return {
      ok: false,
      error: `Aborted: DEMO_SEED_MONGODB_URI must use mongodb:// or mongodb+srv:// (got "${parsed.protocol}"). Nothing written.`,
    };
  }
  if (parsed.dbName === '') {
    return {
      ok: false,
      error:
        'Aborted: DEMO_SEED_MONGODB_URI has no database name. An explicit *_test database name is required. Nothing written.',
    };
  }
  if (!/test/i.test(parsed.dbName)) {
    return {
      ok: false,
      error:
        `Aborted: demo database name must contain "test" (got "${parsed.dbName}"). ` +
        'Refusing to touch any non-test database. Nothing written.',
    };
  }

  // The suites' disposable databases must never hold demo data: the suites
  // drop them on every run. Reject the suite defaults and any database
  // derived from TEST_MONGODB_URI (including its +_curriculum sibling).
  const SUITES_DB_NAMES = new Set(['prostuti_test', 'prostuti_test_curriculum']);
  if (SUITES_DB_NAMES.has(parsed.dbName)) {
    return {
      ok: false,
      error:
        `Aborted: demo database "${parsed.dbName}" is reserved for the backend test suites (they drop it). ` +
        'Use a separate demo database such as prostuti_demo_test. Nothing written.',
    };
  }
  const suitesUri = process.env.TEST_MONGODB_URI?.trim() ?? '';
  if (suitesUri !== '') {
    const suites = parseMongoUri(suitesUri);
    if (
      suites !== null &&
      suites.dbName !== '' &&
      (parsed.dbName === suites.dbName || parsed.dbName === `${suites.dbName}_curriculum`)
    ) {
      return {
        ok: false,
        error:
          'Aborted: demo database matches TEST_MONGODB_URI (or its _curriculum derivative), which the ' +
          'test suites drop. Choose a different demo database name. Nothing written.',
      };
    }
  }

  // Production credential reuse: same host + same username as MONGODB_URI is
  // rejected UNLESS MONGODB_URI already names this exact *_test database
  // (the intended single-file demo-test configuration, where the local
  // backend and the demo scripts deliberately share the demo test DB).
  const prodUri = process.env.MONGODB_URI?.trim() ?? '';
  if (prodUri !== '') {
    const prod = parseMongoUri(prodUri);
    if (prod !== null && prod.host === parsed.host && parsed.username !== '' && prod.username === parsed.username) {
      const prodIsSameTestDb = /test/i.test(prod.dbName) && prod.dbName === parsed.dbName;
      if (!prodIsSameTestDb) {
        return {
          ok: false,
          error:
            'Aborted: demo URI reuses the production host and username from MONGODB_URI. ' +
            'Create separate test-database credentials. Nothing written.',
        };
      }
    }
  }

  return { ok: true, uri, target: { dbName: parsed.dbName, host: parsed.host, username: parsed.username } };
}

/**
 * Confirm the exact target database name. `confirmEnvName` is the
 * script-specific env var (DEMO_SEED_CONFIRM_DB or DEMO_CLEANUP_CONFIRM_DB);
 * when unset, the operator types the database name interactively.
 */
export async function confirmDemoTarget(
  target: DemoDbTarget,
  confirmEnvName: string,
  action: string
): Promise<boolean> {
  const envConfirm = process.env[confirmEnvName]?.trim();
  if (envConfirm !== undefined && envConfirm !== '') {
    return envConfirm === target.dbName;
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    const answer = await rl.question(
      `Type the database name "${target.dbName}" to confirm ${action}: `
    );
    return answer.trim() === target.dbName;
  } finally {
    rl.close();
  }
}
