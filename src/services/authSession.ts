import type { AuthSession } from '../types/auth'
import { readJson, removeStoredValue, writeJson } from '../utils/storage'

const SESSION_KEY = 'prostuti.auth.session.v1'

export interface StoredSession {
  accessToken: string
  tokenType: 'Bearer'
  expiresAt: number
}

export function saveSession(session: AuthSession): StoredSession {
  const stored: StoredSession = {
    accessToken: session.accessToken,
    tokenType: 'Bearer',
    expiresAt: Date.now() + session.expiresIn * 1000,
  }
  writeJson(SESSION_KEY, stored)
  return stored
}

export function readSession(): StoredSession | null {
  const stored = readJson<StoredSession>(SESSION_KEY)
  if (!stored || typeof stored.accessToken !== 'string' || !stored.accessToken) return null
  if (typeof stored.expiresAt !== 'number' || stored.expiresAt <= Date.now()) {
    removeStoredValue(SESSION_KEY)
    return null
  }
  return stored
}

export function clearSession(): void {
  removeStoredValue(SESSION_KEY)
}
