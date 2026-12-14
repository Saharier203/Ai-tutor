import type { StudentProfile, UpdateProfileInput } from '../types/profile'
import { apiRequest } from './apiClient'

export function getMe(token: string): Promise<StudentProfile> {
  return apiRequest<StudentProfile>('/users/me', { token })
}

export function updateMe(token: string, input: UpdateProfileInput): Promise<StudentProfile> {
  return apiRequest<StudentProfile>('/users/me', {
    method: 'PATCH',
    token,
    body: input,
  })
}
