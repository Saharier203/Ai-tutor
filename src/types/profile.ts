import type { UserRole } from './auth'

export interface StudentOnboarding {
  completed: boolean
  completedAt: string | null
  classId: string | null
  curriculumVersionId: string | null
  goalIds: string[]
  dailyMinutes: number | null
  examName: string | null
  examYear: number | null
  examDate: string | null
  targetGpa: string | null
}

export interface StudentProfile {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt: string
  onboarding: StudentOnboarding
}

export interface OnboardingUpdate {
  classId?: string
  curriculumVersionId?: string
  goalIds?: string[]
  dailyMinutes?: number
  examName?: string
  examYear?: number
  examDate?: string | null
  targetGpa?: string
}

export interface UpdateProfileInput {
  name?: string
  onboarding?: OnboardingUpdate
}

export interface ClassRecord {
  id: string
  name: string
  nameBn: string
  order: number
  isActive: boolean
}

export interface CurriculumVersionRecord {
  id: string
  classId: string
  name: string
  nameBn: string
  order: number
  isActive: boolean
}

export interface SubjectRecord {
  id: string
  curriculumVersionId: string
  name: string
  nameBn: string
  order: number
  isActive: boolean
}

export interface ChapterRecord {
  id: string
  subjectId: string
  name: string
  nameBn: string
  order: number
  isActive: boolean
}

export interface TopicRecord {
  id: string
  chapterId: string
  name: string
  nameBn: string
  order: number
  isActive: boolean
}

export interface Paginated<T> {
  items: T[]
  page: number
  limit: number
  total: number
  totalPages: number
}
