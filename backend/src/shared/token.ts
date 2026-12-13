import jwt from 'jsonwebtoken';

export interface TokenConfig {
  jwtSecret: string;
  jwtAccessTtl: number;
}

/** Thrown when the JWT configuration itself is invalid (server misconfiguration). */
export class TokenConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TokenConfigError';
  }
}

export interface VerifiedToken {
  sub: string;
}

const MIN_SECRET_LENGTH = 32;
const ACCEPTED_ALGORITHMS: jwt.Algorithm[] = ['HS256'];

function assertConfig(config: TokenConfig): void {
  if (typeof config.jwtSecret !== 'string' || config.jwtSecret.length < MIN_SECRET_LENGTH) {
    throw new TokenConfigError(
      `Invalid JWT configuration: JWT_SECRET must be at least ${MIN_SECRET_LENGTH} characters long.`
    );
  }
  if (!Number.isInteger(config.jwtAccessTtl) || config.jwtAccessTtl < 1) {
    throw new TokenConfigError('Invalid JWT configuration: JWT_ACCESS_TTL must be a positive integer.');
  }
}

/**
 * Signs a short-lived HS256 access token.
 * Claims are limited to `sub`, `iat` and `exp` — no PII, no role
 * (authorization always uses the current database role).
 * iss/aud are omitted until the owner defines their values.
 */
export function signAccessToken(payload: { sub: string }, config: TokenConfig): string {
  assertConfig(config);
  return jwt.sign({ sub: payload.sub }, config.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: config.jwtAccessTtl,
  });
}

/**
 * Verifies an access token: pinned HS256 only (rejects `none` and any other
 * algorithm), valid signature, required `sub`/`iat`/`exp`, unexpired.
 * All verification failures throw — callers map them to one generic 401.
 */
export function verifyAccessToken(token: string, config: TokenConfig): VerifiedToken {
  assertConfig(config);
  const decoded = jwt.verify(token, config.jwtSecret, { algorithms: ACCEPTED_ALGORITHMS });
  if (typeof decoded === 'string') {
    throw new jwt.JsonWebTokenError('Malformed token payload');
  }
  if (typeof decoded.sub !== 'string' || decoded.sub.length === 0) {
    throw new jwt.JsonWebTokenError('Missing sub claim');
  }
  if (typeof decoded.iat !== 'number' || typeof decoded.exp !== 'number') {
    throw new jwt.JsonWebTokenError('Missing iat or exp claim');
  }
  return { sub: decoded.sub };
}
