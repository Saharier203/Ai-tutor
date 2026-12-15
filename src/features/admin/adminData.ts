import { useAuth } from '../../app/AuthProvider'
import { apiRequest } from '../../services/apiClient'
import { adminAiApi, adminCoreApi, adminExamsApi, adminGradingsApi, adminQuestionsApi } from '../../services/adminApi'
import type {
  AdminClass, AdminNotification, AiUsageDay, Chapter, Complaint, ContentItem, CurriculumVersion,
  Exam, GradingItem, ManagedUser, Payment, Plan, Question, Resource, Subject, Topic,
} from '../../types/admin'

/**
 * Real-API data layer for the admin panel (Stage D).
 * Pages use this when a genuine staff/admin session exists; otherwise they fall
 * back to the demo store (`adminDemoService`) so temporary demo viewing still works.
 */
export function useRealAdmin(): { token: string | null; realAdmin: boolean } {
  const { token, user } = useAuth()
  return { token, realAdmin: Boolean(token && user && (user.role === 'admin' || user.role === 'staff')) }
}

interface Paginated<T> { items: T[]; page: number; limit: number; total: number; totalPages: number }
const page = <T>(path: string, token: string) => apiRequest<Paginated<T>>(path, { token })
const get = <T>(path: string, token: string) => apiRequest<T>(path, { token })
const send = <T>(path: string, token: string, body: unknown, method: 'POST' | 'PATCH') =>
  apiRequest<T>(path, { token, body, method })

const iso = (v: unknown): string => (typeof v === 'string' ? v : v instanceof Date ? v.toISOString() : new Date().toISOString())

// ---------------------------------------------------------------- academic
export type AcademicSlice = { classes: AdminClass[]; curricula: CurriculumVersion[]; subjects: Subject[]; chapters: Chapter[]; topics: Topic[] }

interface ApiClass { id: string; name: string; nameBn: string; order: number; isActive: boolean; description?: string }
interface ApiVersion { id: string; classId: string; name: string; nameBn: string; order: number; isActive: boolean; year?: number; language?: 'bn' | 'en' }
interface ApiSubject { id: string; curriculumVersionId: string; name: string; nameBn: string; order: number; isActive: boolean; description?: string; icon?: string }
interface ApiChapter { id: string; subjectId: string; name: string; nameBn: string; order: number; isActive: boolean; chapterNumber?: number; description?: string }
interface ApiTopic { id: string; chapterId: string; name: string; nameBn: string; order: number; isActive: boolean }

export async function loadAcademic(token: string): Promise<AcademicSlice> {
  const classes = (await page<ApiClass>('/curriculum/classes?limit=100&includeInactive=true', token)).items
  const curricula: CurriculumVersion[] = []
  const subjects: Subject[] = []
  const chapters: Chapter[] = []
  const topics: Topic[] = []
  for (const cls of classes) {
    const versions = (await page<ApiVersion>(`/curriculum/classes/${cls.id}/curriculum-versions?limit=100&includeInactive=true`, token)).items
    for (const v of versions) {
      curricula.push({ id: v.id, classId: cls.id, name: v.name, year: v.year ?? 2026, language: v.language ?? 'bn', nameBn: v.nameBn, order: v.order, isActive: v.isActive })
      const subs = (await page<ApiSubject>(`/curriculum/subjects?classId=${cls.id}&curriculumVersionId=${v.id}&limit=100&includeInactive=true`, token)).items
      for (const sub of subs) {
        subjects.push({ id: sub.id, classId: cls.id, curriculumVersionId: v.id, name: sub.name, nameBn: sub.nameBn, description: sub.description, icon: sub.icon, order: sub.order, isActive: sub.isActive })
        const chs = (await page<ApiChapter>(`/curriculum/subjects/${sub.id}/chapters?limit=100&includeInactive=true`, token)).items
        for (const ch of chs) {
          chapters.push({ id: ch.id, classId: cls.id, curriculumVersionId: v.id, subjectId: sub.id, name: ch.name, nameBn: ch.nameBn, chapterNumber: ch.chapterNumber ?? ch.order, description: ch.description, order: ch.order, isActive: ch.isActive })
          const tops = (await page<ApiTopic>(`/curriculum/chapters/${ch.id}/topics?limit=100&includeInactive=true`, token)).items
          for (const t of tops) topics.push({ id: t.id, chapterId: ch.id, name: t.name, nameBn: t.nameBn, order: t.order, isActive: t.isActive })
        }
      }
    }
  }
  return {
    classes: classes.map((c) => ({ id: c.id, name: c.name, nameBn: c.nameBn, order: c.order, isActive: c.isActive, description: c.description })),
    curricula, subjects, chapters, topics,
  }
}

export const curriculumAdmin = {
  createClass: (token: string, b: unknown) => send('/curriculum/classes', token, b, 'POST'),
  updateClass: (token: string, id: string, b: unknown) => send(`/curriculum/classes/${id}`, token, b, 'PATCH'),
  createVersion: (token: string, b: unknown) => send('/curriculum/curriculum-versions', token, b, 'POST'),
  updateVersion: (token: string, id: string, b: unknown) => send(`/curriculum/curriculum-versions/${id}`, token, b, 'PATCH'),
  createSubject: (token: string, b: unknown) => send('/curriculum/subjects', token, b, 'POST'),
  updateSubject: (token: string, id: string, b: unknown) => send(`/curriculum/subjects/${id}`, token, b, 'PATCH'),
  createChapter: (token: string, b: unknown) => send('/curriculum/chapters', token, b, 'POST'),
  updateChapter: (token: string, id: string, b: unknown) => send(`/curriculum/chapters/${id}`, token, b, 'PATCH'),
  createTopic: (token: string, b: unknown) => send('/curriculum/topics', token, b, 'POST'),
  updateTopic: (token: string, id: string, b: unknown) => send(`/curriculum/topics/${id}`, token, b, 'PATCH'),
}

// ---------------------------------------------------------------- questions
interface ApiQuestion {
  id: string; type: Question['type']; status: Question['status']; source: Question['source']
  classId: string; curriculumVersionId: string; subjectId: string; chapterId: string | null; topicId: string | null
  text: string; difficulty: Question['difficulty']; totalMarks: number; language: 'bn' | 'en'; explanation?: string
  options?: string[]; correctOptions?: number[]; multipleSelect?: boolean; passage?: string
  creativeParts?: Question['creativeParts']; modelAnswer?: string
  rubric?: { text: string; marks: number; alternative?: string }[]; commonMistakes?: string; evaluationInstructions?: string
  createdAt: string; updatedAt: string
}
export function mapQuestion(q: ApiQuestion): Question {
  return {
    id: q.id, type: q.type, status: q.status, source: q.source,
    classId: q.classId, curriculumVersionId: q.curriculumVersionId, subjectId: q.subjectId,
    chapterId: q.chapterId ?? '', topicId: q.topicId ?? undefined,
    text: q.text, difficulty: q.difficulty, totalMarks: q.totalMarks, language: q.language, explanation: q.explanation,
    options: q.options, correctOptions: q.correctOptions, multipleSelect: q.multipleSelect,
    passage: q.passage, creativeParts: q.creativeParts, modelAnswer: q.modelAnswer,
    rubric: q.rubric?.map((r, i) => ({ id: `rp-${i}`, text: r.text, marks: r.marks, alternative: r.alternative })),
    commonMistakes: q.commonMistakes, evaluationInstructions: q.evaluationInstructions,
    createdAt: iso(q.createdAt), updatedAt: iso(q.updatedAt),
  }
}
export async function loadQuestions(token: string): Promise<{ questions: Question[] }> {
  const res = (await adminQuestionsApi.list(token, { limit: 100 })) as Paginated<ApiQuestion>
  return { questions: res.items.map(mapQuestion) }
}
export async function loadQuestion(token: string, id: string): Promise<Question> {
  return mapQuestion(await get<ApiQuestion>(`/admin/questions/${id}`, token))
}

// ---------------------------------------------------------------- exams
interface ApiExam {
  id: string; title: string; description?: string; status: Exam['status']
  classId: string; curriculumVersionId: string; subjectId: string
  chapterIds: string[]; topicIds: string[]; questionTypes: Exam['questionTypes']; questionIds: string[]
  autoSelect: boolean; difficultyDistribution: Exam['difficultyDistribution']
  totalMarks: number; durationMinutes: number; questionCount: number
  startAt?: string | null; endAt?: string | null; attemptLimit: number
  randomizeQuestions: boolean; randomizeOptions: boolean; showExplanations: boolean
  createdAt: string
}
export function mapExam(e: ApiExam): Exam {
  return {
    id: e.id, title: e.title, description: e.description, status: e.status,
    classId: e.classId, curriculumVersionId: e.curriculumVersionId, subjectId: e.subjectId,
    chapterIds: e.chapterIds ?? [], topicIds: e.topicIds ?? [], questionTypes: e.questionTypes ?? [],
    questionIds: e.questionIds ?? [], autoSelect: e.autoSelect, difficultyDistribution: e.difficultyDistribution,
    totalMarks: e.totalMarks, durationMinutes: e.durationMinutes, questionCount: e.questionCount,
    startAt: e.startAt ?? undefined, endAt: e.endAt ?? undefined, attemptLimit: e.attemptLimit,
    randomizeQuestions: e.randomizeQuestions, randomizeOptions: e.randomizeOptions, showExplanations: e.showExplanations,
    attempts: 0, createdAt: iso(e.createdAt),
  }
}
export async function loadExams(token: string): Promise<{ exams: Exam[] }> {
  const res = (await adminExamsApi.list(token, { limit: 100 })) as Paginated<ApiExam>
  return { exams: res.items.map(mapExam) }
}

// ---------------------------------------------------------------- grading
interface ApiGrading {
  id: string; studentName: string; examTitle: string; subjectName: string; questionText: string
  maxMarks: number; submittedAt: string; status: GradingItem['status']; confidence: number | null
  aiResult: { awardedMarks: number | null; detectedAnswer: string; mistakes: string[]; explanation: string; suggestedAnswer: string; confidence?: number } | null
  review?: { awardedMarks: number; feedback: string; reviewerId?: string; reviewer?: string; reviewedAt?: string; at?: string } | null
  reviewReason?: string
}
export function mapGrading(g: ApiGrading): GradingItem {
  return {
    id: g.id, studentName: g.studentName, examTitle: g.examTitle, subjectName: g.subjectName,
    questionText: g.questionText, maxMarks: g.maxMarks, submittedAt: iso(g.submittedAt),
    status: g.status, confidence: g.aiResult?.confidence ?? g.confidence ?? null,
    aiResult: g.aiResult ? {
      awardedMarks: g.aiResult.awardedMarks, detectedAnswer: g.aiResult.detectedAnswer,
      mistakes: g.aiResult.mistakes ?? [], explanation: g.aiResult.explanation, suggestedAnswer: g.aiResult.suggestedAnswer,
    } : null,
    review: g.review ? {
      awardedMarks: g.review.awardedMarks, feedback: g.review.feedback,
      reviewer: g.review.reviewer ?? g.review.reviewerId ?? 'Reviewer',
      at: iso(g.review.at ?? g.review.reviewedAt ?? new Date().toISOString()),
    } : null,
    reviewReason: g.reviewReason,
  }
}
export async function loadGradings(token: string): Promise<{ gradings: GradingItem[] }> {
  const res = (await adminGradingsApi.list(token, { limit: 100 })) as Paginated<ApiGrading>
  return { gradings: res.items.map(mapGrading) }
}
export async function loadGrading(token: string, id: string): Promise<GradingItem> {
  return mapGrading(await get<ApiGrading>(`/admin/gradings/${id}`, token))
}

// ---------------------------------------------------------------- complaints
interface ApiComplaint {
  id: string; studentName: string; examTitle: string; questionText: string; aiMarks: number
  reason: string; status: Complaint['status']; createdAt: string
  history?: { note: string }[] | string[]
}
export function mapComplaint(c: ApiComplaint): Complaint {
  return {
    id: c.id, studentName: c.studentName, examTitle: c.examTitle, questionText: c.questionText,
    aiMarks: c.aiMarks, reason: c.reason, submittedAt: iso(c.createdAt), status: c.status,
    history: (c.history ?? []).map((h) => (typeof h === 'string' ? h : h.note)),
  }
}
export async function loadComplaints(token: string): Promise<{ complaints: Complaint[] }> {
  const res = (await adminCoreApi.complaints(token, { limit: 100 })) as Paginated<ApiComplaint>
  return { complaints: res.items.map(mapComplaint) }
}

// ---------------------------------------------------------------- users
interface ApiUser { id: string; name: string; email: string; role: ManagedUser['role']; status: string; classId?: string | null; registeredAt: string }
export async function loadUsers(token: string): Promise<{ users: ManagedUser[] }> {
  const [res, academic] = await Promise.all([
    adminCoreApi.users(token, { limit: 100 }) as Promise<Paginated<ApiUser>>,
    loadAcademic(token).catch(() => null),
  ])
  const className = (id?: string | null) => academic?.classes.find((c) => c.id === id)?.name
  return {
    users: res.items.map((u) => ({
      id: u.id, name: u.name, email: u.email, role: u.role,
      className: className(u.classId), registeredAt: iso(u.registeredAt),
      status: (u.status === 'inactive' ? 'inactive' : 'active') as ManagedUser['status'],
      examCount: 0, subscription: '—',
    })),
  }
}

// ---------------------------------------------------------------- commerce
export async function loadPlans(token: string): Promise<{ plans: Plan[] }> {
  const res = (await adminCoreApi.plans(token)) as Plan[]
  return { plans: res }
}
interface ApiPayment { id: string; studentName: string; planName: string; transactionRef: string; amountBdt: number; provider: string; date?: string; createdAt: string; status: Payment['status'] }
export async function loadPayments(token: string): Promise<{ payments: Payment[] }> {
  const res = (await adminCoreApi.payments(token, { limit: 100 })) as Paginated<ApiPayment>
  return {
    payments: res.items.map((p) => ({
      id: p.id, studentName: p.studentName, planName: p.planName, transactionRef: p.transactionRef,
      amountBdt: p.amountBdt, provider: p.provider, date: iso(p.date ?? p.createdAt), status: p.status,
    })),
  }
}

// ---------------------------------------------------------------- content
export async function loadResources(token: string): Promise<{ resources: Resource[] }> {
  const res = (await adminCoreApi.resources(token)) as Resource[]
  return { resources: res.map((r) => ({ ...r, classId: (r as unknown as { classId?: string | null }).classId ?? r.classId, subjectId: (r as unknown as { subjectId?: string | null }).subjectId ?? r.subjectId, chapterId: (r as unknown as { chapterId?: string | null }).chapterId ?? r.chapterId })) }
}
export async function loadContents(token: string): Promise<{ contents: ContentItem[] }> {
  return { contents: (await adminCoreApi.contents(token)) as ContentItem[] }
}
export async function loadNotifications(token: string): Promise<{ notifications: AdminNotification[] }> {
  const res = (await adminCoreApi.notifications(token)) as AdminNotification[]
  return { notifications: res.map((n) => ({ ...n, publishAt: n.publishAt ? iso(n.publishAt) : new Date().toISOString() })) }
}

// ---------------------------------------------------------------- system
interface ApiAudit { id: string; actor: string; actorEmail?: string; action: string; targetType: string; targetId?: string; previousValue?: unknown; newValue?: unknown; at: string }
export async function loadAudit(token: string): Promise<{ audit: { id: string; actor: string; action: string; target: string; previousValue?: string; newValue?: string; at: string }[] }> {
  const res = (await adminCoreApi.auditLogs(token, { limit: 100 })) as Paginated<ApiAudit>
  return {
    audit: res.items.map((a) => ({
      id: a.id, actor: a.actorEmail || a.actor, action: a.action,
      target: `${a.targetType}${a.targetId ? ':' + a.targetId : ''}`,
      previousValue: a.previousValue === undefined ? undefined : JSON.stringify(a.previousValue).slice(0, 200),
      newValue: a.newValue === undefined ? undefined : JSON.stringify(a.newValue).slice(0, 200),
      at: iso(a.at),
    })),
  }
}

interface ApiUsageItem { feature: 'generation' | 'grading'; model: string; inputTokens: number; outputTokens: number; estimatedCostUsd: number; latencyMs: number; status: string; createdAt: string }
export async function loadAiUsage(token: string): Promise<{ aiUsage: AiUsageDay[] }> {
  const res = (await adminAiApi.usage(token, { limit: 100 })) as Paginated<ApiUsageItem>
  const byKey = new Map<string, AiUsageDay>()
  for (const u of res.items) {
    const date = iso(u.createdAt).slice(0, 10)
    const key = `${date}|${u.feature}`
    const cur = byKey.get(key) ?? { date, feature: u.feature, requests: 0, succeeded: 0, failed: 0, inputTokens: 0, outputTokens: 0, costUsd: 0, latencyMs: 0, model: u.model }
    cur.requests++; if (u.status === 'failed') cur.failed++; else cur.succeeded++
    cur.inputTokens += u.inputTokens; cur.outputTokens += u.outputTokens; cur.costUsd += u.estimatedCostUsd; cur.latencyMs = Math.max(cur.latencyMs, u.latencyMs)
    byKey.set(key, cur)
  }
  return { aiUsage: [...byKey.values()].sort((a, b) => a.date.localeCompare(b.date)) }
}

export interface ReportsSummary {
  students: number; questions: number; publishedExams: number; pendingGradings: number
  revenueBdt: number; successfulPayments: number
  aiUsageByFeature: { _id: string; requests: number; succeeded: number; failed: number; inputTokens: number; outputTokens: number; costUsd: number }[]
}
export async function loadReportsSummary(token: string): Promise<ReportsSummary> {
  return (await adminCoreApi.reportsSummary(token)) as ReportsSummary
}
