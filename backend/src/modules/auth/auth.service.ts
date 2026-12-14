import { AppConfig } from '../../config/env';
import { signAccessToken } from '../../shared/token';
import { Role } from '../../shared/types';
import { hashPassword, verifyPassword } from './password';
import { LoginInput, RegisterInput } from './auth.validation';
import { User } from '../users/user.model';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  onboardingCompleted: boolean;
  createdAt: Date;
}

export interface LoginResult {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: PublicUser;
}

export class AuthError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'AuthError';
    this.status = status;
  }
}

const EMAIL_TAKEN = 'An account with this email already exists';
const INVALID_CREDENTIALS = 'Invalid email or password';
const EMAIL_MAX = 254;

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase().slice(0, EMAIL_MAX);
}

function isDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === 11000
  );
}

function toPublicUser(user: {
  _id: unknown;
  name?: string;
  email: string;
  role: Role;
  onboardingCompleted?: boolean;
  createdAt: Date;
}): PublicUser {
  const fallbackName = user.email.split('@')[0] || 'শিক্ষার্থী';
  return {
    id: String(user._id),
    name: user.name?.trim() || fallbackName,
    email: user.email,
    role: user.role,
    onboardingCompleted: user.onboardingCompleted ?? false,
    createdAt: user.createdAt,
  };
}

/**
 * Creates a student account. `role` is forced server-side — the strict
 * request schema never accepts it. Uniqueness is pre-checked and the unique
 * index race is mapped to the same 409.
 */
export async function register(input: RegisterInput): Promise<PublicUser> {
  const email = normalizeEmail(input.email);
  const passwordHash = await hashPassword(input.password);
  try {
    const user = await User.create({ name: input.name, email, passwordHash, role: 'student' });
    return toPublicUser(user);
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new AuthError(EMAIL_TAKEN, 409);
    }
    throw err;
  }
}

/** Verifies credentials and issues the Bearer access token. */
export async function login(input: LoginInput, config: AppConfig): Promise<LoginResult> {
  const email = normalizeEmail(input.email);
  const user = await User.findOne({ email }).select('+passwordHash');
  const valid =
    user !== null && (await verifyPassword(input.password, user.passwordHash));
  if (!user || !valid) {
    throw new AuthError(INVALID_CREDENTIALS, 401);
  }
  const accessToken = signAccessToken({ sub: String(user._id) }, config);
  return {
    accessToken,
    tokenType: 'Bearer',
    expiresIn: config.jwtAccessTtl,
    user: toPublicUser(user),
  };
}
