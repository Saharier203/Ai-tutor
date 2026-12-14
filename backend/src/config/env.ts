import dotenv from 'dotenv';

export interface AppConfig {
  mongodbUri: string;
  port: number;
  nodeEnv: string;
  corsOrigin: string[];
  jwtSecret: string;
  jwtAccessTtl: number;
}

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ConfigError';
  }
}

const DEFAULT_PORT = 5000;
const DEFAULT_NODE_ENV = 'development';
const DEFAULT_CORS_ORIGIN = 'http://localhost:5173';
const DEFAULT_JWT_ACCESS_TTL = 900;
const MIN_JWT_SECRET_LENGTH = 32;
const MAX_JWT_ACCESS_TTL = 86400;

function parseCorsOrigin(raw: string): string[] {
  return raw.split(',').map((s) => s.trim()).filter((s) => s.length > 0);
}

export function validateEnv(raw: NodeJS.ProcessEnv): AppConfig {
  const missing: string[] = [];
  const mongodbUri = raw.MONGODB_URI?.trim() ?? '';
  if (mongodbUri === '') {
    missing.push('MONGODB_URI');
  }
  const jwtSecret = raw.JWT_SECRET?.trim() ?? '';
  if (jwtSecret === '') {
    missing.push('JWT_SECRET');
  }
  if (missing.length > 0) {
    throw new ConfigError(
      `Missing required environment variable(s): ${missing.join(', ')}. ` +
        'Copy backend/.env.example to backend/.env and fill in the values.'
    );
  }
  if (jwtSecret.length < MIN_JWT_SECRET_LENGTH) {
    // Never echo the secret value itself in an error message.
    throw new ConfigError(
      `Invalid JWT_SECRET: must be at least ${MIN_JWT_SECRET_LENGTH} characters long.`
    );
  }

  const portRaw = raw.PORT?.trim() ?? '';
  let port = DEFAULT_PORT;
  if (portRaw !== '') {
    const parsed = Number(portRaw);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
      throw new ConfigError(
        `Invalid PORT: "${portRaw}". Expected an integer between 1 and 65535.`
      );
    }
    port = parsed;
  }

  const nodeEnv = raw.NODE_ENV?.trim() || DEFAULT_NODE_ENV;
  const corsOrigin = raw.CORS_ORIGIN?.trim()
    ? parseCorsOrigin(raw.CORS_ORIGIN)
    : [DEFAULT_CORS_ORIGIN];

  const ttlRaw = raw.JWT_ACCESS_TTL?.trim() ?? '';
  let jwtAccessTtl = DEFAULT_JWT_ACCESS_TTL;
  if (ttlRaw !== '') {
    const parsed = Number(ttlRaw);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > MAX_JWT_ACCESS_TTL) {
      throw new ConfigError(
        `Invalid JWT_ACCESS_TTL: "${ttlRaw}". Expected an integer between 1 and ${MAX_JWT_ACCESS_TTL} seconds.`
      );
    }
    jwtAccessTtl = parsed;
  }

  return { mongodbUri, port, nodeEnv, corsOrigin, jwtSecret, jwtAccessTtl };
}

/** Database name from a MongoDB URI path, or '' when absent/unparseable. Never returns credentials. */
export function parseDbName(uri: string): string {
  try {
    return decodeURIComponent(new URL(uri).pathname.replace(/^\/+/, '')).trim();
  } catch {
    return '';
  }
}

/**
 * Fail fast when PROSTUTI_EXPECTED_DB_NAME is set but the configured
 * MONGODB_URI names a different database. This guards dedicated test/demo
 * env files (loaded via DOTENV_CONFIG_PATH) against accidentally pointing
 * at a production database. Error text contains database names only.
 */
export function assertExpectedDbName(uri: string, expected: string): void {
  const actual = parseDbName(uri);
  if (actual !== expected) {
    throw new ConfigError(
      `Refusing to start: configured database is "${actual === '' ? '<none>' : actual}" ` +
        `but PROSTUTI_EXPECTED_DB_NAME is "${expected}".`
    );
  }
}

export function loadEnv(): AppConfig {
  dotenv.config();
  const config = validateEnv(process.env);
  const expectedDb = process.env.PROSTUTI_EXPECTED_DB_NAME?.trim() ?? '';
  if (expectedDb !== '') {
    assertExpectedDbName(config.mongodbUri, expectedDb);
  }
  return config;
}