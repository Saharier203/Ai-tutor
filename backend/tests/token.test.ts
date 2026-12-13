import jwt from 'jsonwebtoken';
import { describe, expect, it } from 'vitest';
import { signAccessToken, TokenConfigError, verifyAccessToken } from '../src/shared/token';

const SECRET = 'test-secret-at-least-32-characters-long!';
const config = { jwtSecret: SECRET, jwtAccessTtl: 900 };

function base64url(value: object): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

describe('access tokens', () => {
  it('round-trips sub through sign and verify', () => {
    const token = signAccessToken({ sub: 'user-id-123' }, config);

    expect(verifyAccessToken(token, config)).toEqual({ sub: 'user-id-123' });
  });

  it('contains exactly sub, iat and exp — no role, no PII, no iss/aud', () => {
    const token = signAccessToken({ sub: 'user-id-123' }, config);
    const payload = jwt.decode(token) as Record<string, unknown>;

    expect(Object.keys(payload).sort()).toEqual(['exp', 'iat', 'sub']);
    expect(payload).not.toHaveProperty('role');
    expect(payload).not.toHaveProperty('email');
    expect(payload).not.toHaveProperty('iss');
    expect(payload).not.toHaveProperty('aud');
  });

  it('rejects an expired token', () => {
    const expired = jwt.sign({ sub: 'user-id-123' }, SECRET, {
      algorithm: 'HS256',
      expiresIn: -10,
    });

    expect(() => verifyAccessToken(expired, config)).toThrow(/expired/i);
  });

  it('rejects a tampered signature', () => {
    const token = signAccessToken({ sub: 'user-id-123' }, config);
    const [header, payload] = token.split('.');
    const forged = `${header}.${payload}.${Buffer.from('not-a-signature').toString('base64url')}`;

    expect(() => verifyAccessToken(forged, config)).toThrow();
  });

  it('rejects the alg=none attack', () => {
    const forged = `${base64url({ alg: 'none', typ: 'JWT' })}.${base64url({
      sub: 'user-id-123',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 900,
    })}.`;

    expect(() => verifyAccessToken(forged, config)).toThrow();
  });

  it('rejects tokens signed with a different HMAC algorithm despite a valid secret', () => {
    const hs512 = jwt.sign({ sub: 'user-id-123' }, SECRET, {
      algorithm: 'HS512',
      expiresIn: 900,
    });

    expect(() => verifyAccessToken(hs512, config)).toThrow(/algorithm/i);
  });

  it('rejects a validly signed token that lacks the sub claim', () => {
    const noSub = jwt.sign({ role: 'admin' }, SECRET, { algorithm: 'HS256', expiresIn: 900 });

    expect(() => verifyAccessToken(noSub, config)).toThrow(/sub/i);
  });

  it('throws TokenConfigError — not a verification error — for bad configuration', () => {
    expect(() => signAccessToken({ sub: 'x' }, { jwtSecret: 'short', jwtAccessTtl: 900 })).toThrow(
      TokenConfigError
    );
    expect(() =>
      signAccessToken({ sub: 'x' }, { jwtSecret: SECRET, jwtAccessTtl: 0 })
    ).toThrow(TokenConfigError);
  });
});
