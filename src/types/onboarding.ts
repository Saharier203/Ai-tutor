export interface ClassOption {
  id: string
  label: string
  stage: string
  examName: string
}

export interface CurriculumVersionOption {
  id: string
  classId: string
  label: string
  description: string
}

export interface GoalOption {
  id: string
  label: string
  description: string
}

export interface DailyStudyOption {
  minutes: number
  label: string
  description: string
}

export interface TargetGpaOption {
  id: string
  label: string
}

export interface OnboardingDraft {
  classId: string
  curriculumVersionId: string
  goalIds: string[]
  dailyMinutes: number
  examName: string
  examYear: number
  examDate: string
  targetGpa: string
}

export interface StudentOnboardingProfile extends OnboardingDraft {
  fullName: string
  email: string
  completedAt: string
}

export interface OnboardingErrors {
  classId?: string
  curriculumVersionId?: string
  goalIds?: string
  dailyMinutes?: string
  examDate?: string
}
