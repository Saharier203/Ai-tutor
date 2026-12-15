import { useSyncExternalStore } from 'react'
import type { AdminState } from '../types/admin'

/** Frontend-only demo repository. Replace methods with API calls in Stage D.
 *  Clearly labelled DEMO data — never persisted to any backend/database. */
const now = '2026-12-15T10:30:00.000Z'
const d = (day: number) => `2026-12-${String(day).padStart(2, '0')}T09:00:00.000Z`

function seed(): AdminState {
  const classes = [6, 7, 8, 9, 10, 11, 12].map((n) => ({
    id: `class-${n}`, name: `Class ${n}`, nameBn: `শ্রেণি ${n}`, order: n, isActive: n !== 12,
    description: n === 12 ? 'Demo: inactive example' : undefined,
  }))
  const curricula = [
    { id: 'cur-9-bn', classId: 'class-9', name: 'NCTB 2026', year: 2026, language: 'bn' as const, nameBn: 'এনসিটিবি ২০২৬ (বাংলা)', order: 1, isActive: true },
    { id: 'cur-9-en', classId: 'class-9', name: 'NCTB 2026 English', year: 2026, language: 'en' as const, nameBn: 'এনসিটিবি ২০২৬ (English)', order: 2, isActive: true },
    { id: 'cur-10-bn', classId: 'class-10', name: 'NCTB 2026', year: 2026, language: 'bn' as const, nameBn: 'এনসিটিবি ২০২৬ (বাংলা)', order: 1, isActive: true },
    { id: 'cur-8-bn', classId: 'class-8', name: 'NCTB 2026', year: 2026, language: 'bn' as const, nameBn: 'এনসিটিবি ২০২৬ (বাংলা)', order: 1, isActive: true },
  ]
  const subjects = [
    { id: 'sub-math9', classId: 'class-9', curriculumVersionId: 'cur-9-bn', name: 'Mathematics', nameBn: 'গণিত', order: 1, isActive: true, description: 'Demo subject' },
    { id: 'sub-phy9', classId: 'class-9', curriculumVersionId: 'cur-9-bn', name: 'Physics', nameBn: 'পদার্থবিজ্ঞান', order: 2, isActive: true },
    { id: 'sub-math10', classId: 'class-10', curriculumVersionId: 'cur-10-bn', name: 'Higher Mathematics', nameBn: 'উচ্চতর গণিত', order: 1, isActive: true },
    { id: 'sub-math9en', classId: 'class-9', curriculumVersionId: 'cur-9-en', name: 'Mathematics (English)', nameBn: 'গণিত (English)', order: 1, isActive: true },
  ]
  const chapters = [
    { id: 'ch-algebra', classId: 'class-9', curriculumVersionId: 'cur-9-bn', subjectId: 'sub-math9', name: 'Algebra', nameBn: 'বীজগণিত', chapterNumber: 1, order: 1, isActive: true, description: 'Demo chapter' },
    { id: 'ch-geo', classId: 'class-9', curriculumVersionId: 'cur-9-bn', subjectId: 'sub-math9', name: 'Geometry', nameBn: 'জ্যামিতি', chapterNumber: 2, order: 2, isActive: true },
    { id: 'ch-motion', classId: 'class-9', curriculumVersionId: 'cur-9-bn', subjectId: 'sub-phy9', name: 'Motion', nameBn: 'গতি', chapterNumber: 1, order: 1, isActive: true },
  ]
  const topics = [
    { id: 'top-factor', chapterId: 'ch-algebra', name: 'Factorisation', nameBn: 'উৎপাদকে বিশ্লেষণ', order: 1, isActive: true },
    { id: 'top-eq', chapterId: 'ch-algebra', name: 'Equations', nameBn: 'সমীকরণ', order: 2, isActive: true },
    { id: 'top-tri', chapterId: 'ch-geo', name: 'Triangles', nameBn: 'ত্রিভুজ', order: 1, isActive: true },
    { id: 'top-vel', chapterId: 'ch-motion', name: 'Velocity', nameBn: 'বেগ', order: 1, isActive: true },
  ]
  const baseQ = { classId: 'class-9', curriculumVersionId: 'cur-9-bn', subjectId: 'sub-math9', chapterId: 'ch-algebra', topicId: 'top-factor', language: 'bn' as const, createdAt: now, updatedAt: now }
  const questions: AdminState['questions'] = [
    { ...baseQ, id: 'q1', type: 'mcq', status: 'published', source: 'manual', text: 'x² − 5x + 6 = 0 এর মূলদ্বয় কত?', difficulty: 'easy', totalMarks: 1, options: ['2, 3', '1, 6', '−2, −3', '5, 6'], correctOptions: [0], multipleSelect: false, explanation: 'উৎপাদক: (x−2)(x−3)=0' },
    { ...baseQ, id: 'q2', type: 'mcq', status: 'approved', source: 'manual', text: 'নিচের কোনটি মৌলিক সংখ্যা?', difficulty: 'easy', totalMarks: 1, options: ['21', '29', '33', '39'], correctOptions: [1], multipleSelect: false },
    { ...baseQ, id: 'q3', type: 'written', status: 'pending', source: 'ai', text: 'প্রমাণ করো যে, প্রদত্ত বীজগাণিতিক রাশির উৎপাদকে বিশ্লেষণ ধাপে ধাপে দেখাও।', difficulty: 'medium', totalMarks: 5, modelAnswer: 'ধাপে ধাপে উৎপাদকে বিশ্লেষণ…', rubric: [{ id: 'r1', text: 'সঠিক সূত্র প্রয়োগ', marks: 2 }, { id: 'r2', text: 'ধাপসমূহ সম্পূর্ণ', marks: 2 }, { id: 'r3', text: 'চূড়ান্ত উত্তর', marks: 1 }], commonMistakes: 'চিহ্ন ভুল', evaluationInstructions: 'ধাপ অনুযায়ী নম্বর দিন।' },
    { ...baseQ, id: 'q4', type: 'creative', status: 'draft', source: 'manual', text: 'উদ্দীপক: একটি বর্গক্ষেত্রের বাহু…', passage: 'উদ্দীপক: একটি বর্গক্ষেত্রের বাহু x একক।', difficulty: 'hard', totalMarks: 10, creativeParts: [{ key: 'ক', text: 'পরিসীমার সূত্র লেখো।', marks: 1, modelAnswer: '4x' }, { key: 'খ', text: 'ব্যাখ্যা করো।', marks: 2, modelAnswer: '…' }, { key: 'গ', text: 'ক্ষেত্রফল নির্ণয় করো।', marks: 3, modelAnswer: 'x²' }, { key: 'ঘ', text: 'মতামত দাও।', marks: 4, modelAnswer: '…' }] },
    { ...baseQ, id: 'q5', type: 'short', status: 'published', source: 'import', text: 'সংজ্ঞা দাও: উৎপাদক।', difficulty: 'easy', totalMarks: 2, modelAnswer: 'যে রাশি দিয়ে ভাগ করা যায়…' },
    { ...baseQ, id: 'q6', type: 'written', status: 'approved', source: 'manual', text: 'ত্রিভুজের কোণসমূহের সমষ্টি প্রমাণ করো।', difficulty: 'medium', totalMarks: 5, modelAnswer: 'সরলরেখার কোণ 180°…', rubric: [{ id: 'r1', text: 'সহায়ক রেখা', marks: 2 }, { id: 'r2', text: 'উপপাদ্য প্রয়োগ', marks: 3 }] },
  ]
  const exams: AdminState['exams'] = [
    { id: 'ex1', title: 'Demo: বীজগণিত অনুশীলনী', description: 'Demo exam', status: 'published', classId: 'class-9', curriculumVersionId: 'cur-9-bn', subjectId: 'sub-math9', chapterIds: ['ch-algebra'], topicIds: ['top-factor'], questionTypes: ['mcq'], questionIds: ['q1', 'q2'], autoSelect: false, difficultyDistribution: { easy: 50, medium: 50, hard: 0 }, totalMarks: 10, durationMinutes: 20, questionCount: 2, attemptLimit: 3, randomizeQuestions: true, randomizeOptions: true, showExplanations: true, attempts: 128, createdAt: now },
    { id: 'ex2', title: 'Demo: লিখিত মূল্যায়ন (Scheduled)', status: 'scheduled', classId: 'class-9', curriculumVersionId: 'cur-9-bn', subjectId: 'sub-math9', chapterIds: ['ch-algebra'], topicIds: [], questionTypes: ['written'], questionIds: ['q6'], autoSelect: false, difficultyDistribution: { easy: 0, medium: 100, hard: 0 }, totalMarks: 5, durationMinutes: 30, questionCount: 1, startAt: '2026-12-20T09:00:00', endAt: '2026-12-27T23:59:00', attemptLimit: 1, randomizeQuestions: false, randomizeOptions: false, showExplanations: false, attempts: 0, createdAt: now },
  ]
  const gradings: AdminState['gradings'] = [
    { id: 'g1', studentName: 'Demo Student A', examTitle: 'Demo: বীজগণিত অনুশীলনী', subjectName: 'গণিত', questionText: 'প্রমাণ করো…', maxMarks: 5, submittedAt: d(14), status: 'needs_review', confidence: 0.62, aiResult: { awardedMarks: 3, detectedAnswer: 'ছাত্রের উত্তর (demo detected text)…', mistakes: ['ধাপ ২ অনুপস্থিত'], explanation: 'Demo AI explanation', suggestedAnswer: 'Model answer…' }, reviewReason: 'Low confidence (demo)' },
    { id: 'g2', studentName: 'Demo Student B', examTitle: 'Demo: লিখিত মূল্যায়ন', subjectName: 'গণিত', questionText: 'ত্রিভুজের কোণ…', maxMarks: 5, submittedAt: d(15), status: 'queued', confidence: null, aiResult: null },
    { id: 'g3', studentName: 'Demo Student C', examTitle: 'Demo: লিখিত মূল্যায়ন', subjectName: 'গণিত', questionText: 'ত্রিভুজের কোণ…', maxMarks: 5, submittedAt: d(13), status: 'completed', confidence: 0.94, aiResult: { awardedMarks: 5, detectedAnswer: '…', mistakes: [], explanation: 'Demo AI explanation', suggestedAnswer: 'Model answer…' } },
    { id: 'g4', studentName: 'Demo Student D', examTitle: 'Demo: লিখিত মূল্যায়ন', subjectName: 'গণিত', questionText: 'প্রমাণ করো…', maxMarks: 5, submittedAt: d(12), status: 'failed', confidence: null, aiResult: null, reviewReason: 'Image unreadable (demo)' },
  ]
  const complaints: AdminState['complaints'] = [
    { id: 'c1', studentName: 'Demo Student A', examTitle: 'Demo: বীজগণিত অনুশীলনী', questionText: 'প্রমাণ করো…', aiMarks: 3, reason: 'Demo: ধাপ ২-এ নম্বর কম দেওয়া হয়েছে বলে মনে করি।', submittedAt: d(15), status: 'open', history: ['Submitted (demo)'] },
  ]
  const users: AdminState['users'] = Array.from({ length: 8 }, (_, i) => ({
    id: `u${i + 1}`, name: `Demo Student ${i + 1}`, email: `demo${i + 1}@example.com`, role: i === 0 ? 'staff' as const : 'student' as const,
    className: 'Class 9', registeredAt: d(10 + i), status: i === 5 ? 'inactive' as const : 'active' as const, lastActivity: d(15), examCount: 4 + i * 3, subscription: i % 3 === 0 ? 'Premium (demo)' : 'Free',
  }))
  const plans: AdminState['plans'] = [
    { id: 'p-free', name: 'Free', priceBdt: 0, mcqPerDay: 3, writtenPerMonth: 2, durationDays: 30, isActive: true },
    { id: 'p-basic', name: 'Basic', priceBdt: 149, mcqPerDay: 20, writtenPerMonth: 10, durationDays: 30, isActive: true },
    { id: 'p-premium', name: 'Premium', priceBdt: 299, mcqPerDay: 999, writtenPerMonth: 30, durationDays: 30, isActive: true },
  ]
  const payments: AdminState['payments'] = [
    { id: 'pay1', studentName: 'Demo Student 1', planName: 'Premium', transactionRef: 'DEMO-TXN-001', amountBdt: 299, provider: 'Demo Provider', date: d(14), status: 'successful' },
    { id: 'pay2', studentName: 'Demo Student 2', planName: 'Basic', transactionRef: 'DEMO-TXN-002', amountBdt: 149, provider: 'Demo Provider', date: d(15), status: 'pending' },
    { id: 'pay3', studentName: 'Demo Student 3', planName: 'Basic', transactionRef: 'DEMO-TXN-003', amountBdt: 149, provider: 'Demo Provider', date: d(12), status: 'failed' },
  ]
  const resources: AdminState['resources'] = [
    { id: 'res1', title: 'Demo: বীজগণিত নোট', description: 'Demo', kind: 'notes', classId: 'class-9', subjectId: 'sub-math9', chapterId: 'ch-algebra', language: 'bn', url: '#demo-resource', visibility: 'published' },
    { id: 'res2', title: 'Demo: পরীক্ষা-স্বল্প বই', kind: 'book', classId: 'class-9', subjectId: 'sub-math9', language: 'bn', url: '#demo-resource', visibility: 'draft' },
  ]
  const contents: AdminState['contents'] = [
    { id: 'ct1', kind: 'faq', title: 'Demo FAQ: কীভাবে শুরু করবো?', body: 'Demo content…', status: 'published' },
    { id: 'ct2', kind: 'announcement', title: 'Demo ঘোষণা', body: 'Demo…', status: 'draft' },
  ]
  const notifications: AdminState['notifications'] = [
    { id: 'n1', title: 'Demo: সাপ্তাহিক রিভিশন', message: 'Demo notification…', audience: 'Class 9', publishAt: d(16), status: 'scheduled' },
  ]
  const audit: AdminState['audit'] = [
    { id: 'a1', actor: 'Demo Admin', action: 'seed', target: 'Demo dataset', at: now },
  ]
  const aiUsage: AdminState['aiUsage'] = Array.from({ length: 7 }, (_, i) => ({
    date: d(9 + i), feature: i % 2 ? 'grading' as const : 'generation' as const, requests: 20 + i * 7, succeeded: 18 + i * 6, failed: 2,
    inputTokens: 12000 + i * 2000, outputTokens: 4000 + i * 700, costUsd: 0.12 + i * 0.03, latencyMs: 1400 + i * 120, model: 'demo-model (not connected)',
  }))
  return { classes, curricula, subjects, chapters, topics, questions, exams, gradings, complaints, users, plans, payments, resources, contents, notifications, audit, aiUsage }
}

let state: AdminState = seed()
const listeners = new Set<() => void>()
function emit() { listeners.forEach((l) => l()) }
export function getAdminState(): AdminState { return state }
export function subscribeAdmin(fn: () => void) { listeners.add(fn); return () => { listeners.delete(fn) } }
export function useAdminState(): AdminState { return useSyncExternalStore(subscribeAdmin, getAdminState, getAdminState) }

export function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

/** Apply a mutation to a cloned draft and append an audit entry (demo). */
export function mutate(label: string, fn: (draft: AdminState) => void) {
  const draft = structuredClone(state)
  fn(draft)
  draft.audit = [{ id: uid('audit'), actor: 'Demo Admin', action: label, target: 'Admin panel (demo)', at: new Date().toISOString() }, ...draft.audit]
  state = draft
  emit()
}
export function resetDemoData() { state = seed(); emit() }

export const isAdminDemoEnabled = (): boolean =>
  (import.meta.env.VITE_ENABLE_ADMIN_DEMO_LOGIN as string | undefined) === 'true'

const DEMO_KEY = 'prostuti:admin-demo'
export function enterAdminDemo() { sessionStorage.setItem(DEMO_KEY, '1') }
export function exitAdminDemo() { sessionStorage.removeItem(DEMO_KEY) }
export function hasAdminDemoSession(): boolean {
  try { return sessionStorage.getItem(DEMO_KEY) === '1' } catch { return false }
}
