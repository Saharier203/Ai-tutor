import type {
  AuthSession,
  AuthUser,
  LoginCredentials,
  RegisterStudentInput,
} from '../types/auth'
import { apiRequest } from './apiClient'

export function registerStudentApi(input: RegisterStudentInput): Promise<AuthUser> {
  return apiRequest<AuthUser>('/auth/register', {
    method: 'POST',
    body: { name: input.name, email: input.email, password: input.password },
  })
}

export function loginStudentApi(input: LoginCredentials): Promise<AuthSession> {
  return apiRequest<AuthSession>('/auth/login', {
    method: 'POST',
    body: { email: input.email, password: input.password },
  })
}
