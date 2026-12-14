import type {
  AuthSession,
  AuthUser,
  LoginCredentials,
  RegisterStudentInput,
} from '../types/auth'
import { readJson, removeStoredValue, writeJson } from '../utils/storage'

const SESSION_KEY = 'prostuti.demo.session.v1'
const STUDENTS_KEY = 'prostuti.demo.students.v1'
const MOCK_DELAY = 450

interface DemoStudent {
  id: string
  name: string
  email: string
}

export type MockAuthErrorCode = 'duplicate-email'

export class MockAuthError extends Error {
  readonly code: MockAuthErrorCode

  constructor(code: MockAuthErrorCode, message: string) {
    super(message)
    this.name = 'MockAuthError'
    this.code = code
  }
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase()
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `demo-${Date.now()}`
}

function readStudents(): DemoStudent[] {
  return readJson<DemoStudent[]>(STUDENTS_KEY) ?? []
}

function toAuthUser(student: DemoStudent): AuthUser {
  return {
    id: student.id,
    name: student.name,
    email: student.email,
    role: 'student',
    onboardingCompleted: false,
  }
}

function toSession(student: DemoStudent): AuthSession {
  return {
    accessToken: `demo.${student.id}`,
    tokenType: 'Bearer',
    expiresIn: 900,
    user: toAuthUser(student),
  }
}

export async function registerStudent(input: RegisterStudentInput): Promise<AuthSession> {
  await wait(MOCK_DELAY)

  const email = normalizeEmail(input.email)
  const students = readStudents()

  if (students.some((student) => student.email === email)) {
    throw new MockAuthError('duplicate-email', 'An account with this email already exists')
  }

  const student: DemoStudent = {
    id: createId(),
    name: input.name.trim(),
    email,
  }

  writeJson(STUDENTS_KEY, [...students, student])

  const session = toSession(student)
  writeJson(SESSION_KEY, session)
  return session
}

export async function loginStudent(credentials: LoginCredentials): Promise<AuthSession> {
  await wait(MOCK_DELAY)

  const email = normalizeEmail(credentials.email)
  const existing = readStudents().find((student) => student.email === email)
  const student: DemoStudent = existing ?? {
    id: createId(),
    name: email.split('@')[0] || 'শিক্ষার্থী',
    email,
  }

  const session = toSession(student)
  writeJson(SESSION_KEY, session)
  return session
}

export async function logoutStudent(): Promise<void> {
  await wait(150)
  removeStoredValue(SESSION_KEY)
}

export function getStoredSession(): AuthSession | null {
  return readJson<AuthSession>(SESSION_KEY)
}
