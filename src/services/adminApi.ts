import { apiRequest } from './apiClient'

/**
 * Stage D typed clients for the real admin backend APIs (Part 16).
 * These are used when a real staff/admin Bearer session exists.
 * The temporary demo login NEVER calls these (it has no token) — demo pages
 * continue to use `adminDemoService` until each module is migrated.
 */
export interface AdminListQuery { page?: number; limit?: number; search?: string }

function opts(token: string, body?: unknown, method: 'GET' | 'POST' | 'PATCH' = 'GET') {
  return { token, body, method }
}
function qs(query: object): string {
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== '') params.set(k, String(v))
  const s = params.toString()
  return s ? `?${s}` : ''
}

export const adminQuestionsApi = {
  list: (token: string, q: AdminListQuery & { type?: string; status?: string; difficulty?: string; subjectId?: string } = {}) =>
    apiRequest<unknown>(`/admin/questions${qs(q)}`, opts(token)),
  create: (token: string, body: unknown) => apiRequest<unknown>('/admin/questions', opts(token, body, 'POST')),
  update: (token: string, id: string, body: unknown) => apiRequest<unknown>(`/admin/questions/${id}`, opts(token, body, 'PATCH')),
  setStatus: (token: string, id: string, status: string) => apiRequest<unknown>(`/admin/questions/${id}/status/${status}`, opts(token, undefined, 'POST')),
  duplicate: (token: string, id: string) => apiRequest<unknown>(`/admin/questions/${id}/duplicate`, opts(token, undefined, 'POST')),
  archive: (token: string, id: string) => apiRequest<unknown>(`/admin/questions/${id}/archive`, opts(token, undefined, 'POST')),
  updateRubric: (token: string, id: string, body: unknown) => apiRequest<unknown>(`/admin/questions/${id}/rubric`, opts(token, body, 'PATCH')),
  bulkImport: (token: string, body: unknown) => apiRequest<unknown>('/admin/questions/import', opts(token, body, 'POST')),
}

export const adminExamsApi = {
  list: (token: string, q: AdminListQuery & { status?: string } = {}) => apiRequest<unknown>(`/admin/exams${qs(q)}`, opts(token)),
  create: (token: string, body: unknown) => apiRequest<unknown>('/admin/exams', opts(token, body, 'POST')),
  update: (token: string, id: string, body: unknown) => apiRequest<unknown>(`/admin/exams/${id}`, opts(token, body, 'PATCH')),
  preview: (token: string, id: string) => apiRequest<unknown>(`/admin/exams/${id}/preview`, opts(token)),
  setStatus: (token: string, id: string, status: string) => apiRequest<unknown>(`/admin/exams/${id}/status/${status}`, opts(token, undefined, 'POST')),
}

export const adminAiApi = {
  generate: (token: string, body: unknown) => apiRequest<unknown>('/admin/ai/generate', opts(token, body, 'POST')),
  grade: (token: string, body: unknown) => apiRequest<unknown>('/admin/ai/grade', opts(token, body, 'POST')),
  usage: (token: string, q: AdminListQuery & { feature?: string } = {}) => apiRequest<unknown>(`/admin/ai/usage${qs(q)}`, opts(token)),
}

export const adminGradingsApi = {
  list: (token: string, q: AdminListQuery & { status?: string } = {}) => apiRequest<unknown>(`/admin/gradings${qs(q)}`, opts(token)),
  get: (token: string, id: string) => apiRequest<unknown>(`/admin/gradings/${id}`, opts(token)),
  run: (token: string, id: string) => apiRequest<unknown>(`/admin/gradings/${id}/run`, opts(token, undefined, 'POST')),
  retry: (token: string, id: string) => apiRequest<unknown>(`/admin/gradings/${id}/retry`, opts(token, undefined, 'POST')),
  approve: (token: string, id: string) => apiRequest<unknown>(`/admin/gradings/${id}/approve`, opts(token, undefined, 'POST')),
  manualReview: (token: string, id: string, body: unknown) => apiRequest<unknown>(`/admin/gradings/${id}/manual-review`, opts(token, body, 'POST')),
  requestResubmission: (token: string, id: string) => apiRequest<unknown>(`/admin/gradings/${id}/request-resubmission`, opts(token, undefined, 'POST')),
}

export const adminCoreApi = {
  users: (token: string, q: AdminListQuery = {}) => apiRequest<unknown>(`/admin/users${qs(q)}`, opts(token)),
  setUserActive: (token: string, id: string, isActive: boolean) => apiRequest<unknown>(`/admin/users/${id}/status`, opts(token, { isActive }, 'PATCH')),
  plans: (token: string) => apiRequest<unknown>('/admin/plans', opts(token)),
  createPlan: (token: string, body: unknown) => apiRequest<unknown>('/admin/plans', opts(token, body, 'POST')),
  payments: (token: string, q: AdminListQuery & { status?: string } = {}) => apiRequest<unknown>(`/admin/payments${qs(q)}`, opts(token)),
  refundReview: (token: string, id: string) => apiRequest<unknown>(`/admin/payments/${id}/refund-review`, opts(token, undefined, 'POST')),
  complaints: (token: string, q: AdminListQuery & { status?: string } = {}) => apiRequest<unknown>(`/admin/complaints${qs(q)}`, opts(token)),
  resolveComplaint: (token: string, id: string, body: unknown) => apiRequest<unknown>(`/admin/complaints/${id}/resolve`, opts(token, body, 'POST')),
  userDetail: (token: string, id: string) => apiRequest<unknown>(`/admin/users/${id}`, opts(token)),
  paymentDetail: (token: string, id: string) => apiRequest<unknown>(`/admin/payments/${id}`, opts(token)),
  resources: (token: string) => apiRequest<unknown>('/admin/resources', opts(token)),
  createResource: (token: string, body: unknown) => apiRequest<unknown>('/admin/resources', opts(token, body, 'POST')),
  updateResource: (token: string, id: string, body: unknown) => apiRequest<unknown>(`/admin/resources/${id}`, opts(token, body, 'PATCH')),
  contents: (token: string) => apiRequest<unknown>('/admin/content', opts(token)),
  createContent: (token: string, body: unknown) => apiRequest<unknown>('/admin/content', opts(token, body, 'POST')),
  updateContent: (token: string, id: string, body: unknown) => apiRequest<unknown>(`/admin/content/${id}`, opts(token, body, 'PATCH')),
  notifications: (token: string) => apiRequest<unknown>('/admin/notifications', opts(token)),
  createNotification: (token: string, body: unknown) => apiRequest<unknown>('/admin/notifications', opts(token, body, 'POST')),
  updateNotification: (token: string, id: string, body: unknown) => apiRequest<unknown>(`/admin/notifications/${id}`, opts(token, body, 'PATCH')),
  reportsSummary: (token: string) => apiRequest<unknown>('/admin/reports/summary', opts(token)),
  auditLogs: (token: string, q: AdminListQuery & { action?: string } = {}) => apiRequest<unknown>(`/admin/audit-logs${qs(q)}`, opts(token)),
  validateUpload: (token: string, body: unknown) => apiRequest<unknown>('/admin/uploads/validate', opts(token, body, 'POST')),
}
