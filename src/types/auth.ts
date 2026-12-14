export type UserRole = 'student' | 'staff' | 'admin'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  onboardingCompleted: boolean
}

export interface AuthSession {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
  user: AuthUser
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterStudentInput {
  name: string
  email: string
  password: string
}
