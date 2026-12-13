/**
 * Shared MongoDB safety guard for the DB integration suites
 * (`tests/auth.db.test.ts`, `tests/curriculum.db.test.ts`).
 *
 * Every suite **drops** the database it connects to, so the guard parses the
 * URI (never a substring check of the whole string) and refuses to run unless:
 *   - the URI parses,
 *   - the protocol is `mongodb:` or `mongodb+srv:`,
 *   - an explicit database name is present,
 *   - that database name contains `test`.
 * Credentials (`user:password@`) are redacted from every message.
 *
 * Suites that may run in parallel Vitest workers must derive distinct database
 * names via `resolveTestDatabase(uri, suffix)` so one suite can never drop
 * another suite's data mid-run.
 */

/** Strips `user:password@` from any mongodb URI before logging or errors. */
export function redactUri(uri: string): string {
  return uri.replace(/(:\/\/)[^/@\s]+@/, '$1***@');
}

/**
 * Parses a MongoDB URI and returns its database name (path segment).
 * Throws with a credential-free message for unusable URIs.
 */
export function parseDatabaseName(uri: string): string {
  let parsed: URL;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error('Refusing to run: TEST_MONGODB_URI is not a parseable URI.');
  }
  if (parsed.protocol !== 'mongodb:' && parsed.protocol !== 'mongodb+srv:') {
    throw new Error(
      `Refusing to run: TEST_MONGODB_URI must use mongodb:// or mongodb+srv:// (got "${parsed.protocol}").`
    );
  }
  const dbName = decodeURIComponent(parsed.pathname.replace(/^\//, ''));
  if (dbName === '') {
    throw new Error(
      'Refusing to run: TEST_MONGODB_URI has no database name — this suite drops the database it connects to, so an explicit name is required.'
    );
  }
  if (!/test/i.test(dbName)) {
    throw new Error(
      `Refusing to run: test database name must contain "test" (got "${dbName}") — ` +
        'this suite drops the database it connects to and must never touch a real one.'
    );
  }
  return dbName;
}

export interface TestDatabase {
  /** Connection string to use (original, or with the derived database name). */
  uri: string;
  /** Database name this suite will drop/use. */
  name: string;
  /** Hostname for redacted log lines. */
  host: string;
}

/**
 * Applies the guard to `baseUri` and resolves the database this suite runs
 * against. With a `suffix` (e.g. `'_curriculum'`), the database name becomes
 * `<parsed name><suffix>` — query parameters (`tls`, `replicaSet`, …) are
 * preserved — so parallel suites never share (and never drop) one database.
 * The suffix path re-checks the derived name for `test` defensively.
 */
export function resolveTestDatabase(baseUri: string, suffix = ''): TestDatabase {
  const baseName = parseDatabaseName(baseUri);
  if (suffix === '') {
    return { uri: baseUri, name: baseName, host: new URL(baseUri).hostname };
  }
  const name = `${baseName}${suffix}`;
  if (!/test/i.test(name)) {
    throw new Error(
      `Refusing to run: derived test database name must contain "test" (got "${name}").`
    );
  }
  const parsed = new URL(baseUri);
  parsed.pathname = `/${name}`;
  return { uri: parsed.toString(), name, host: parsed.hostname };
}
