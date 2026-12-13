import { randomBytes, scrypt, timingSafeEqual } from 'crypto';

export const SCRYPT_PARAMS = {
  N: 32768,
  r: 8,
  p: 1,
  keylen: 32,
  saltBytes: 16,
  // Node's default maxmem (32 MiB) is insufficient for N=32768, r=8
  // (128*N*r = 32 MiB plus overhead — verified to fail on the dev machine).
  maxmem: 64 * 1024 * 1024,
} as const;

const HASH_PATTERN =
  /^scrypt\$(\d+)\$(\d+)\$(\d+)\$([A-Za-z0-9+/]+={0,2})\$([A-Za-z0-9+/]+={0,2})$/;

function scryptAsync(
  password: string,
  salt: Buffer,
  keylen: number,
  options: { N: number; r: number; p: number; maxmem: number }
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keylen, options, (err, derivedKey) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(derivedKey);
    });
  });
}

/**
 * Hashes a password with the approved scrypt parameters.
 * Format: `scrypt$<N>$<r>$<p>$<salt-b64>$<hash-b64>` — parameters travel with
 * the hash so cost can be raised later without invalidating existing hashes.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SCRYPT_PARAMS.saltBytes);
  const key = await scryptAsync(password, salt, SCRYPT_PARAMS.keylen, {
    N: SCRYPT_PARAMS.N,
    r: SCRYPT_PARAMS.r,
    p: SCRYPT_PARAMS.p,
    maxmem: SCRYPT_PARAMS.maxmem,
  });
  return `scrypt$${SCRYPT_PARAMS.N}$${SCRYPT_PARAMS.r}$${SCRYPT_PARAMS.p}$${salt.toString(
    'base64'
  )}$${key.toString('base64')}`;
}

function isSupportedParams(N: number, r: number, p: number): boolean {
  if (!Number.isInteger(N) || !Number.isInteger(r) || !Number.isInteger(p)) return false;
  if (N < 1024 || N > 1048576 || (N & (N - 1)) !== 0) return false; // power of two, bounded
  if (r < 1 || r > 32 || p < 1 || p > 16) return false;
  if (128 * N * r > SCRYPT_PARAMS.maxmem) return false; // would exceed approved memory
  return true;
}

/**
 * Verifies a password against a stored hash. Returns false (never throws) for
 * wrong passwords, malformed formats, and unsupported parameters — callers
 * treat every failure identically so no internal detail leaks.
 */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const match = HASH_PATTERN.exec(stored);
  if (!match) return false;

  const N = Number(match[1]);
  const r = Number(match[2]);
  const p = Number(match[3]);
  if (!isSupportedParams(N, r, p)) return false;

  const salt = Buffer.from(match[4], 'base64');
  const expected = Buffer.from(match[5], 'base64');
  if (salt.length < 8 || expected.length < 16 || expected.length > 64) return false;

  let actual: Buffer;
  try {
    actual = await scryptAsync(password, salt, expected.length, { N, r, p, maxmem: SCRYPT_PARAMS.maxmem });
  } catch {
    return false;
  }
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}
