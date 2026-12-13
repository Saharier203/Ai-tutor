import { randomBytes, scrypt } from 'crypto';
import { describe, expect, it } from 'vitest';
import { hashPassword, SCRYPT_PARAMS, verifyPassword } from '../src/modules/auth/password';

function defaultMaxmemAttempt(): Promise<void> {
  return new Promise((resolve, reject) => {
    scrypt('password', randomBytes(16), 32, { N: 32768, r: 8, p: 1 }, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

describe('scrypt password hashing', () => {
  it('hashes with the approved parameters and verifies the correct password', async () => {
    const hash = await hashPassword('correct horse battery staple');

    expect(hash).toMatch(
      /^scrypt\$32768\$8\$1\$[A-Za-z0-9+/]+={0,2}\$[A-Za-z0-9+/]+={0,2}$/
    );

    await expect(verifyPassword('correct horse battery staple', hash)).resolves.toBe(true);
  });

  it('rejects the wrong password', async () => {
    const hash = await hashPassword('correct horse battery staple');

    await expect(verifyPassword('wrong password', hash)).resolves.toBe(false);
  });

  it('produces a different hash for every call (random salt)', async () => {
    const [a, b] = await Promise.all([hashPassword('same password'), hashPassword('same password')]);

    expect(a).not.toBe(b);
    await expect(verifyPassword('same password', a)).resolves.toBe(true);
    await expect(verifyPassword('same password', b)).resolves.toBe(true);
  });

  it('returns false — never throws — for malformed or non-scrypt stored values', async () => {
    const malformed = [
      '',
      'plaintext',
      'scrypt',
      'scrypt$not-a-number$8$1$c2FsdA$aGFzaA',
      'scrypt$32768$8$1$only-four-parts',
      'bcrypt$2b$10$abcdefghijklmnopqrstuv',
      'scrypt$32768$8$1$$',
    ];

    for (const stored of malformed) {
      await expect(verifyPassword('anything', stored)).resolves.toBe(false);
    }
  });

  it('rejects stored hashes with unsupported parameters instead of attempting them', async () => {
    const salt = Buffer.alloc(16, 1).toString('base64');
    const digest = Buffer.alloc(32, 2).toString('base64');
    const unsupported = [
      // N not a power of two
      `scrypt$30000$8$1$${salt}$${digest}`,
      // r out of range
      `scrypt$32768$64$1$${salt}$${digest}`,
      // memory requirement (128*N*r) exceeds the approved 64 MiB maxmem
      `scrypt$262144$8$1$${salt}$${digest}`,
    ];

    for (const stored of unsupported) {
      await expect(verifyPassword('anything', stored)).resolves.toBe(false);
    }
  });

  it('confirms Node default maxmem cannot complete the approved parameters (why 64 MiB is set)', async () => {
    await expect(defaultMaxmemAttempt()).rejects.toThrow(/memory limit/i);
    expect(SCRYPT_PARAMS.maxmem).toBe(64 * 1024 * 1024);
  });
});
