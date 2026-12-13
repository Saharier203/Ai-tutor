import { rateLimit } from 'express-rate-limit';
import { fail } from '../shared/response';

export interface RateLimitOptions {
  windowMs: number;
  limit: number;
}

/**
 * Fixed-window per-IP limiter returning the standard error envelope on 429.
 *
 * Proxy topology (Phase 2.1): `trust proxy` is intentionally NOT enabled on
 * the Express app, so `req.ip` is the TCP peer address and `X-Forwarded-For`
 * is ignored — correct while the backend is directly exposed (dev and the
 * current deployment assumption). express-rate-limit v8 detects a client
 * sending XFF while trust proxy is false, logs a one-time
 * ERR_ERL_UNEXPECTED_X_FORWARDED_FOR error, and still keys on the TCP peer —
 * forwarded headers are never trusted for keying. If the backend is later
 * placed behind a reverse proxy, set `trust proxy` narrowly (specific hop
 * count or the proxy's address) and document the topology before deploying —
 * never `trust proxy: true`.
 *
 * Counters live in process memory: they reset on restart and are not shared
 * across instances (documented limitation, accepted for single-process
 * Phase 2.1; no Redis).
 */
export function createRateLimit(options: RateLimitOptions): ReturnType<typeof rateLimit> {
  return rateLimit({
    windowMs: options.windowMs,
    limit: options.limit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json(fail('Too many requests, please try again later'));
    },
  });
}
