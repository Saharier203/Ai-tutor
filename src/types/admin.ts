export type EntityId = string
export type Status = 'active' | 'inactive'

export interface AdminClass { id: EntityId; name: string; nameBn: string; order: number; isActive: boolean; description?: string }
export interface CurriculumVersion { id: EntityId; classId: EntityId; name: string; year: number; language: 'bn' | 'en'; nameBn: string; order: number; isActive: boolean }
export interface Subject { id: EntityId; classId: EntityId; curriculumVersionId: EntityId; name: string; nameBn: string; description?: string; icon?: string; order: number; isActive: boolean }
export interface Chapter { id: EntityId; classId: EntityId; curriculumVersionId: EntityId; subjectId: EntityId; name: string; nameBn: string; chapterNumber: number; description?: string; order: number; isActive: boolean }
export interface Topic { id: EntityId; chapterId: EntityId; name: string; nameBn: string; order: number; isActive: boolean }

export type QuestionType = 'mcq' | 'short' | 'creative' | 'written'
export type QuestionStatus = 'draft' | 'pending' | 'approved' | 'published' | 'archived'
export type Difficulty = 'easy' | 'medium' | 'hard'
export interface RubricPoint { id: string; text: string; marks: number; alternative?: string }
export interface CreativePart { key: 'ক' | 'খ' | 'গ' | 'ঘ'; text: string; marks: number; modelAnswer: string }
export interface Question {
  id: EntityId; type: QuestionType; status: QuestionStatus; source: 'manual' | 'import' | 'ai'
  classId: EntityId; curriculumVersionId: EntityId; subjectId: EntityId; chapterId: EntityId; topicId?: EntityId
  text: string; difficulty: Difficulty; totalMarks: number; language: 'bn' | 'en'; explanation?: string
  options?: string[]; correctOptions?: number[]; multipleSelect?: boolean
  modelAnswer?: string; rubric?: RubricPoint[]; commonMistakes?: string; evaluationInstructions?: string
  passage?: string; creativeParts?: CreativePart[]
  createdAt: string; updatedAt: string
}
export type ExamStatus = 'draft' | 'published' | 'scheduled' | 'closed' | 'archived'
export interface Exam {
  id: EntityId; title: string; description?: string; status: ExamStatus
  classId: EntityId; curriculumVersionId: EntityId; subjectId: EntityId
  chapterIds: EntityId[]; topicIds: EntityId[]; questionTypes: QuestionType[]
  questionIds: EntityId[]; autoSelect: boolean; difficultyDistribution: Record<Difficulty, number>
  totalMarks: number; durationMinutes: number; questionCount: number
  startAt?: string; endAt?: string; attemptLimit: number; randomizeQuestions: boolean; randomizeOptions: boolean; showExplanations: boolean
  attempts: number; createdAt: string
}
export type GradingStatus = 'queued' | 'processing' | 'completed' | 'failed' | 'needs_review' | 'needs_resubmission'
export interface GradingItem {
  id: EntityId; studentName: string; examTitle: string; subjectName: string; questionText: string; maxMarks: number
  submittedAt: string; status: GradingStatus; confidence: number | null
  aiResult: { awardedMarks: number | null; detectedAnswer: string; mistakes: string[]; explanation: string; suggestedAnswer: string } | null
  review?: { awardedMarks: number; feedback: string; reviewer: string; at: string } | null
  reviewReason?: string
}
export interface Complaint { id: EntityId; studentName: string; examTitle: string; questionText: string; aiMarks: number; reason: string; submittedAt: string; status: 'open' | 'resolved' | 'rejected' | 'closed'; history: string[] }
export interface ManagedUser { id: EntityId; name: string; email: string; role: 'student' | 'staff' | 'admin'; className?: string; registeredAt: string; status: 'active' | 'inactive' | 'suspended'; lastActivity?: string; examCount: number; subscription: string }
export interface Plan { id: EntityId; name: string; priceBdt: number; mcqPerDay: number; writtenPerMonth: number; durationDays: number; isActive: boolean }
export interface Payment { id: EntityId; studentName: string; planName: string; transactionRef: string; amountBdt: number; provider: string; date: string; status: 'pending' | 'successful' | 'failed' | 'refunded' }
export interface Resource { id: EntityId; title: string; description?: string; kind: 'book' | 'pdf' | 'notes' | 'reference'; classId?: EntityId; subjectId?: EntityId; chapterId?: EntityId; language: 'bn' | 'en'; url: string; visibility: 'draft' | 'published' | 'archived' }
export interface ContentItem { id: EntityId; kind: 'faq' | 'blog' | 'announcement' | 'home' | 'feature' | 'contact'; title: string; body: string; status: 'draft' | 'published' }
export interface AdminNotification { id: EntityId; title: string; message: string; audience: string; publishAt: string; status: 'draft' | 'scheduled' | 'sent' }
export interface AuditEntry { id: EntityId; actor: string; action: string; target: string; previousValue?: string; newValue?: string; at: string }
export interface AiUsageDay { date: string; feature: 'generation' | 'grading'; requests: number; succeeded: number; failed: number; inputTokens: number; outputTokens: number; costUsd: number; latencyMs: number; model: string }

export interface AdminState {
  classes: AdminClass[]; curricula: CurriculumVersion[]; subjects: Subject[]; chapters: Chapter[]; topics: Topic[]
  questions: Question[]; exams: Exam[]; gradings: GradingItem[]; complaints: Complaint[]
  users: ManagedUser[]; plans: Plan[]; payments: Payment[]; resources: Resource[]; contents: ContentItem[]
  notifications: AdminNotification[]; audit: AuditEntry[]; aiUsage: AiUsageDay[]
}
