import { describe, expect, it } from 'vitest';
import { ConfigError, assertExpectedDbName, parseDbName, validateEnv } from '../src/config/env';

const MONGODB_URI = 'mongodb://127.0.0.1:27017/prostuti';
const JWT_SECRET = 'test-secret-at-least-32-characters-long!';

describe('validateEnv', () => {
  it('throws a clear ConfigError when MONGODB_URI is missing', () => {
    expect(() => validateEnv({ JWT_SECRET })).toThrow(ConfigError);
    expect(() => validateEnv({ JWT_SECRET })).toThrow(/MONGODB_URI/);
    expect(() => validateEnv({ MONGODB_URI: '   ', JWT_SECRET })).toThrow(/MONGODB_URI/);
  });

  it('throws a clear ConfigError when JWT_SECRET is missing', () => {
    expect(() => validateEnv({ MONGODB_URI })).toThrow(ConfigError);
    expect(() => validateEnv({ MONGODB_URI })).toThrow(/JWT_SECRET/);
    expect(() => validateEnv({ MONGODB_URI, JWT_SECRET: '   ' })).toThrow(/JWT_SECRET/);
  });

  it('rejects a JWT_SECRET shorter than 32 characters without echoing the value', () => {
    expect(() => validateEnv({ MONGODB_URI, JWT_SECRET: 'too-short' })).toThrow(
      /at least 32 characters/
    );
    expect(() => validateEnv({ MONGODB_URI, JWT_SECRET: 'too-short' })).not.toThrow(/too-short/);
  });

  it('applies documented defaults when optional variables are absent', () => {
    const config = validateEnv({ MONGODB_URI, JWT_SECRET });

    expect(config.mongodbUri).toBe(MONGODB_URI);
    expect(config.port).toBe(5000);
    expect(config.nodeEnv).toBe('development');
    expect(config.corsOrigin).toEqual(['http://localhost:5173']);
    expect(config.jwtSecret).toBe(JWT_SECRET);
    expect(config.jwtAccessTtl).toBe(900);
  });

  it('accepts explicit optional values', () => {
    const config = validateEnv({
      MONGODB_URI,
      JWT_SECRET,
      PORT: '8080',
      NODE_ENV: 'production',
      CORS_ORIGIN: 'https://prostuti.app',
      JWT_ACCESS_TTL: '600',
    });

    expect(config.port).toBe(8080);
    expect(config.nodeEnv).toBe('production');
    expect(config.corsOrigin).toEqual(['https://prostuti.app']);
    expect(config.jwtAccessTtl).toBe(600);
  });

  it('parses a comma-separated CORS_ORIGIN into a trimmed array, dropping blanks', () => {
    const config = validateEnv({
      MONGODB_URI,
      JWT_SECRET,
      CORS_ORIGIN: ' http://localhost:5173 , https://aitutor-topaz-five.vercel.app ,, ',
    });

    expect(config.corsOrigin).toEqual([
      'http://localhost:5173',
      'https://aitutor-topaz-five.vercel.app',
    ]);
  });

  it('rejects an invalid PORT with a clear message', () => {
    expect(() => validateEnv({ MONGODB_URI, JWT_SECRET, PORT: 'abc' })).toThrow(/Invalid PORT/);
    expect(() => validateEnv({ MONGODB_URI, JWT_SECRET, PORT: '99999' })).toThrow(/Invalid PORT/);
  });

  it('rejects an invalid JWT_ACCESS_TTL with a clear message', () => {
    expect(() => validateEnv({ MONGODB_URI, JWT_SECRET, JWT_ACCESS_TTL: 'abc' })).toThrow(
      /Invalid JWT_ACCESS_TTL/
    );
    expect(() => validateEnv({ MONGODB_URI, JWT_SECRET, JWT_ACCESS_TTL: '0' })).toThrow(
      /Invalid JWT_ACCESS_TTL/
    );
    expect(() => validateEnv({ MONGODB_URI, JWT_SECRET, JWT_ACCESS_TTL: '900.5' })).toThrow(
      /Invalid JWT_ACCESS_TTL/
    );
    expect(() => validateEnv({ MONGODB_URI, JWT_SECRET, JWT_ACCESS_TTL: '86401' })).toThrow(
      /Invalid JWT_ACCESS_TTL/
    );
  });
});

describe('parseDbName / assertExpectedDbName', () => {
  it('extracts the database name from mongodb and mongodb+srv URIs', () => {
    expect(parseDbName('mongodb://127.0.0.1:27017/prostuti_demo_test')).toBe('prostuti_demo_test');
    expect(parseDbName('mongodb+srv://user:pass@cluster.example.net/prostuti_demo_test')).toBe(
      'prostuti_demo_test'
    );
  });

  it('returns empty string for missing database or unparseable URIs', () => {
    expect(parseDbName('mongodb://127.0.0.1:27017')).toBe('');
    expect(parseDbName('mongodb://127.0.0.1:27017/')).toBe('');
    expect(parseDbName('not a uri')).toBe('');
  });

  it('accepts a matching expected database name', () => {
    expect(() =>
      assertExpectedDbName('mongodb://127.0.0.1:27017/prostuti_demo_test', 'prostuti_demo_test')
    ).not.toThrow();
  });

  it('rejects a mismatched database without echoing credentials', () => {
    const uri = 'mongodb+srv://produser:prodpass@cluster.example.net/prostuti';
    expect(() => assertExpectedDbName(uri, 'prostuti_demo_test')).toThrow(ConfigError);
    expect(() => assertExpectedDbName(uri, 'prostuti_demo_test')).toThrow(
      /PROSTUTI_EXPECTED_DB_NAME/
    );
    expect(() => assertExpectedDbName(uri, 'prostuti_demo_test')).not.toThrow(/prodpass/);
    expect(() => assertExpectedDbName(uri, 'prostuti_demo_test')).not.toThrow(/cluster\.example/);
  });
});
