import { AuditLog } from '../audit/audit.model';
import { Complaint } from '../complaints/complaint.model';
import { Evaluation } from '../grading/grading.model';
import { AiUsage } from '../ai/aiUsage.model';
import { Exam } from '../exams/exam.model';
import { Question } from '../questions/question.model';
import { AdminNotification, LearningResource, WebsiteContent } from '../resources/resource.model';
import { Payment, Plan } from '../subscriptions/subscription.model';
import { User } from '../users/user.model';
import { AdminError, escapeRegExp, paginate, writeAudit, type Paginated } from '../../shared/admin';

type Actor = { actorId: string; actorEmail: string };

function publicUser(u: { _id: unknown; name?: string; email: string; role: string; isActive?: boolean; class?: unknown; createdAt: Date }) {
  return {
    id: String(u._id), name: u.name ?? '', email: u.email, role: u.role,
    status: u.isActive === false ? 'inactive' : 'active',
    classId: u.class ? String(u.class) : null, registeredAt: u.createdAt,
  };
}

export async function listUsers(query: { page: number; limit: number; search?: string; role?: string; status?: string }) {
  const filter: Record<string, unknown> = {};
  if (query.role) filter.role = query.role;
  if (query.status === 'active') filter.isActive = { $ne: false };
  if (query.status === 'inactive') filter.isActive = false;
  if (query.search) {
    const rx = { $regex: escapeRegExp(query.search), $options: 'i' };
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const docs = await User.find(filter).sort({ createdAt: -1 }).select('name email role isActive class createdAt').lean();
  return paginate(docs.map(publicUser), query.page, query.limit);
}

export async function getUserDetail(id: string) {
  const user = await User.findById(id).select('name email role isActive class curriculumVersion onboardingCompleted createdAt updatedAt');
  if (!user) throw new AdminError('User not found', 404);
  const [evaluations, complaints, payments] = await Promise.all([
    Evaluation.countDocuments({ student: id }),
    Complaint.countDocuments({ student: id }),
    Payment.find({ student: id }).sort({ createdAt: -1 }).limit(5).select('plan amountBdt status transactionRef createdAt').lean(),
  ]);
  return {
    ...publicUser(user.toObject() as Parameters<typeof publicUser>[0]),
    onboardingCompleted: user.onboardingCompleted,
    curriculumVersionId: user.curriculumVersion ? String(user.curriculumVersion) : null,
    evaluationCount: evaluations,
    complaintCount: complaints,
    recentPayments: payments.map((p) => ({ id: String(p._id), amountBdt: p.amountBdt, status: p.status, transactionRef: p.transactionRef, createdAt: p.createdAt })),
  };
}

export async function setUserActive(id: string, isActive: boolean, actor: Actor) {
  const user = await User.findById(id).select('name email role isActive');
  if (!user) throw new AdminError('User not found', 404);
  const previous = { isActive: user.isActive };
  user.isActive = isActive;
  await user.save();
  await writeAudit({ ...actor, action: 'user.status_changed', targetType: 'User', targetId: id, previousValue: previous, newValue: { isActive } });
  return publicUser(user.toObject() as Parameters<typeof publicUser>[0]);
}

export async function listPlans() {
  const docs = await Plan.find().sort({ priceBdt: 1 }).lean();
  return docs.map((p) => ({ id: String(p._id), name: p.name, priceBdt: p.priceBdt, mcqPerDay: p.mcqPerDay, writtenPerMonth: p.writtenPerMonth, durationDays: p.durationDays, isActive: p.isActive }));
}

export async function createPlan(input: { name: string; priceBdt: number; mcqPerDay: number; writtenPerMonth: number; durationDays: number; isActive?: boolean }, actor: Actor) {
  const doc = await Plan.create(input);
  await writeAudit({ ...actor, action: 'plan.created', targetType: 'Plan', targetId: String(doc._id), newValue: { name: doc.name } });
  return { id: String(doc._id), name: doc.name, priceBdt: doc.priceBdt, mcqPerDay: doc.mcqPerDay, writtenPerMonth: doc.writtenPerMonth, durationDays: doc.durationDays, isActive: doc.isActive };
}

export async function updatePlan(id: string, input: Partial<{ name: string; priceBdt: number; mcqPerDay: number; writtenPerMonth: number; durationDays: number; isActive: boolean }>, actor: Actor) {
  const doc = await Plan.findById(id);
  if (!doc) throw new AdminError('Plan not found', 404);
  const previous = { priceBdt: doc.priceBdt, isActive: doc.isActive };
  Object.assign(doc, input);
  await doc.save();
  await writeAudit({ ...actor, action: 'plan.updated', targetType: 'Plan', targetId: id, previousValue: previous, newValue: input });
  return { id: String(doc._id), name: doc.name, priceBdt: doc.priceBdt, mcqPerDay: doc.mcqPerDay, writtenPerMonth: doc.writtenPerMonth, durationDays: doc.durationDays, isActive: doc.isActive };
}

function publicPayment(p: { _id: unknown; student: unknown; plan?: unknown; transactionRef: string; amountBdt: number; provider: string; status: string; refundReviewRequestedAt?: Date | null; createdAt: Date }) {
  return {
    id: String(p._id), studentId: String(p.student), planId: p.plan ? String(p.plan) : null,
    transactionRef: p.transactionRef, amountBdt: p.amountBdt, provider: p.provider, status: p.status,
    refundReviewRequestedAt: p.refundReviewRequestedAt ?? null, createdAt: p.createdAt,
  };
}

export async function listPayments(query: { page: number; limit: number; status?: string; search?: string }) {
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  if (query.search) filter.transactionRef = { $regex: escapeRegExp(query.search), $options: 'i' };
  const docs = await Payment.find(filter).sort({ createdAt: -1 }).lean();
  const studentIds = [...new Set(docs.map((d) => String(d.student)))];
  const planIds = [...new Set(docs.map((d) => d.plan ? String(d.plan) : '').filter(Boolean))];
  const [users, plans] = await Promise.all([
    User.find({ _id: { $in: studentIds } }).select('name email').lean(),
    planIds.length ? Plan.find({ _id: { $in: planIds } }).select('name').lean() : Promise.resolve([]),
  ]);
  const userById = new Map(users.map((u) => [String(u._id), (u as { name?: string }).name || (u as { email: string }).email]));
  const planById = new Map(plans.map((p) => [String(p._id), p.name]));
  return paginate(docs.map((d) => ({
    ...publicPayment(d),
    studentName: userById.get(String(d.student)) ?? 'Unknown student',
    planName: d.plan ? (planById.get(String(d.plan)) ?? 'Plan') : '—',
  })), query.page, query.limit);
}

/** Marks a payment for refund REVIEW only — never initiates a real refund. */
export async function requestRefundReview(id: string, actor: Actor) {
  const doc = await Payment.findById(id);
  if (!doc) throw new AdminError('Payment not found', 404);
  doc.refundReviewRequestedAt = new Date();
  await doc.save();
  await writeAudit({ ...actor, action: 'payment.refund_review_requested', targetType: 'Payment', targetId: id, newValue: { refundReviewRequestedAt: doc.refundReviewRequestedAt } });
  return publicPayment(doc.toObject() as Parameters<typeof publicPayment>[0]);
}

export async function listComplaints(query: { page: number; limit: number; status?: string }) {
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  const docs = await Complaint.find(filter).sort({ createdAt: -1 }).lean();
  const studentIds = [...new Set(docs.map((c) => String(c.student)))];
  const questionIds = [...new Set(docs.map((c) => c.question ? String(c.question) : '').filter(Boolean))];
  const examIds = [...new Set(docs.map((c) => c.exam ? String(c.exam) : '').filter(Boolean))];
  const [users, questions, exams] = await Promise.all([
    User.find({ _id: { $in: studentIds } }).select('name email').lean(),
    questionIds.length ? Question.find({ _id: { $in: questionIds } }).select('text').lean() : Promise.resolve([]),
    examIds.length ? Exam.find({ _id: { $in: examIds } }).select('title').lean() : Promise.resolve([]),
  ]);
  const userById = new Map(users.map((u) => [String(u._id), (u as { name?: string }).name || (u as { email: string }).email]));
  const questionById = new Map(questions.map((q) => [String(q._id), String(q.text)]));
  const examById = new Map(exams.map((e) => [String(e._id), e.title]));
  return paginate(docs.map((c) => ({
    id: String(c._id), studentId: String(c.student), evaluationId: c.evaluation ? String(c.evaluation) : null,
    studentName: userById.get(String(c.student)) ?? 'Unknown student',
    examTitle: c.exam ? (examById.get(String(c.exam)) ?? 'Exam') : 'Written practice',
    questionText: c.question ? (questionById.get(String(c.question)) ?? '') : '',
    aiMarks: c.aiMarks, reason: c.reason, status: c.status, correctedMarks: c.correctedMarks ?? null,
    reviewerNote: c.reviewerNote, history: c.history, createdAt: c.createdAt,
  })), query.page, query.limit);
}

export async function resolveComplaint(id: string, input: { status: 'resolved' | 'rejected' | 'closed'; correctedMarks?: number; reviewerNote?: string }, actor: Actor) {
  const doc = await Complaint.findById(id);
  if (!doc) throw new AdminError('Complaint not found', 404);
  const previous = { status: doc.status, correctedMarks: doc.correctedMarks ?? null };
  doc.status = input.status;
  if (input.correctedMarks !== undefined) {
    if (doc.evaluation) {
      const ev = await Evaluation.findById(doc.evaluation).select('maxMarks');
      if (ev && (input.correctedMarks < 0 || input.correctedMarks > ev.maxMarks)) throw new AdminError(`correctedMarks must be between 0 and ${ev.maxMarks}`, 422);
    }
    doc.correctedMarks = input.correctedMarks;
  }
  if (input.reviewerNote) doc.reviewerNote = input.reviewerNote;
  doc.history.push({ note: `${input.status} by ${actor.actorEmail}${input.correctedMarks !== undefined ? ` · corrected marks ${input.correctedMarks}` : ''}`, actor: actor.actorId, at: new Date() });
  await doc.save();
  // Apply correction as a separate human review on the linked evaluation.
  if (input.status === 'resolved' && input.correctedMarks !== undefined && doc.evaluation) {
    await Evaluation.updateOne(
      { _id: doc.evaluation },
      { $set: { review: { awardedMarks: input.correctedMarks, feedback: input.reviewerNote ?? 'Complaint resolved', reviewerId: actor.actorId, reviewedAt: new Date() }, status: 'completed' } },
    );
  }
  await writeAudit({ ...actor, action: `complaint.${input.status}`, targetType: 'Complaint', targetId: id, previousValue: previous, newValue: { status: doc.status, correctedMarks: doc.correctedMarks ?? null } });
  return { id: String(doc._id), status: doc.status, correctedMarks: doc.correctedMarks ?? null, history: doc.history };
}

function publicResource(r: { _id: unknown; title: string; description?: string; kind: string; classRef?: unknown; subject?: unknown; chapter?: unknown; language: string; url: string; visibility: string }) {
  return {
    id: String(r._id), title: r.title, description: r.description, kind: r.kind, language: r.language, url: r.url, visibility: r.visibility,
    classId: r.classRef ? String(r.classRef) : null, subjectId: r.subject ? String(r.subject) : null, chapterId: r.chapter ? String(r.chapter) : null,
  };
}

export async function listResources() {
  const docs = await LearningResource.find().sort({ createdAt: -1 }).lean();
  return docs.map(publicResource);
}

export async function updateResource(id: string, input: Partial<{ title: string; description: string; kind: 'book' | 'pdf' | 'notes' | 'reference'; classId?: string; subjectId?: string; chapterId?: string; language: 'bn' | 'en'; url: string; visibility: 'draft' | 'published' | 'archived' }>, actor: Actor) {
  const doc = await LearningResource.findById(id);
  if (!doc) throw new AdminError('Resource not found', 404);
  const previous = { visibility: doc.visibility, title: doc.title };
  if (input.title !== undefined) doc.title = input.title;
  if (input.description !== undefined) doc.description = input.description;
  if (input.kind !== undefined) doc.kind = input.kind;
  if (input.language !== undefined) doc.language = input.language;
  if (input.url !== undefined) doc.url = input.url;
  if (input.visibility !== undefined) doc.visibility = input.visibility;
  if (input.classId !== undefined) doc.classRef = input.classId || null;
  if (input.subjectId !== undefined) doc.subject = input.subjectId || null;
  if (input.chapterId !== undefined) doc.chapter = input.chapterId || null;
  await doc.save();
  await writeAudit({ ...actor, action: 'resource.updated', targetType: 'LearningResource', targetId: id, previousValue: previous, newValue: { visibility: doc.visibility } });
  return publicResource(doc.toObject() as Parameters<typeof publicResource>[0]);
}

export async function createResource(input: { title: string; description?: string; kind: 'book' | 'pdf' | 'notes' | 'reference'; classId?: string; subjectId?: string; chapterId?: string; language: 'bn' | 'en'; url: string; visibility: 'draft' | 'published' | 'archived' }, actor: Actor) {
  const doc = await LearningResource.create({ title: input.title, description: input.description, kind: input.kind, classRef: input.classId ?? null, subject: input.subjectId ?? null, chapter: input.chapterId ?? null, language: input.language, url: input.url, visibility: input.visibility });
  await writeAudit({ ...actor, action: 'resource.created', targetType: 'LearningResource', targetId: String(doc._id) });
  return { id: String(doc._id), title: doc.title, kind: doc.kind, visibility: doc.visibility, url: doc.url };
}

export async function listContents() {
  const docs = await WebsiteContent.find().sort({ createdAt: -1 }).lean();
  return docs.map((c) => ({ id: String(c._id), kind: c.kind, title: c.title, body: c.body, status: c.status }));
}

export async function createContent(input: { kind: 'faq' | 'blog' | 'announcement' | 'home' | 'feature' | 'contact'; title: string; body: string; status: 'draft' | 'published' }, actor: Actor) {
  const doc = await WebsiteContent.create(input);
  await writeAudit({ ...actor, action: 'content.created', targetType: 'WebsiteContent', targetId: String(doc._id) });
  return { id: String(doc._id), kind: doc.kind, title: doc.title, status: doc.status };
}

export async function updateContent(id: string, input: Partial<{ kind: 'faq' | 'blog' | 'announcement' | 'home' | 'feature' | 'contact'; title: string; body: string; status: 'draft' | 'published' }>, actor: Actor) {
  const doc = await WebsiteContent.findById(id);
  if (!doc) throw new AdminError('Content not found', 404);
  const previous = { status: doc.status };
  Object.assign(doc, input);
  await doc.save();
  await writeAudit({ ...actor, action: 'content.updated', targetType: 'WebsiteContent', targetId: id, previousValue: previous, newValue: { status: doc.status } });
  return { id: String(doc._id), kind: doc.kind, title: doc.title, body: doc.body, status: doc.status };
}

export async function listNotifications() {
  const docs = await AdminNotification.find().sort({ createdAt: -1 }).lean();
  return docs.map((n) => ({ id: String(n._id), title: n.title, message: n.message, audience: n.audience, publishAt: n.publishAt ?? null, status: n.status }));
}

export async function createNotification(input: { title: string; message: string; audience: string; publishAt?: string; status?: 'draft' | 'scheduled' | 'sent' }, actor: Actor) {
  const doc = await AdminNotification.create({
    title: input.title, message: input.message, audience: input.audience,
    publishAt: input.publishAt ? new Date(input.publishAt) : null,
    status: input.status ?? (input.publishAt ? 'scheduled' : 'draft'), createdBy: actor.actorId,
  });
  await writeAudit({ ...actor, action: 'notification.created', targetType: 'AdminNotification', targetId: String(doc._id) });
  return { id: String(doc._id), title: doc.title, status: doc.status };
}

export async function updateNotification(id: string, input: Partial<{ title: string; message: string; audience: string; publishAt?: string; status: 'draft' | 'scheduled' | 'sent' }>, actor: Actor) {
  const doc = await AdminNotification.findById(id);
  if (!doc) throw new AdminError('Notification not found', 404);
  const previous = { status: doc.status };
  if (input.title !== undefined) doc.title = input.title;
  if (input.message !== undefined) doc.message = input.message;
  if (input.audience !== undefined) doc.audience = input.audience;
  if (input.status !== undefined) doc.status = input.status;
  if (input.publishAt !== undefined) doc.publishAt = input.publishAt ? new Date(input.publishAt) : null;
  await doc.save();
  await writeAudit({ ...actor, action: 'notification.updated', targetType: 'AdminNotification', targetId: id, previousValue: previous, newValue: { status: doc.status } });
  return { id: String(doc._id), title: doc.title, message: doc.message, audience: doc.audience, publishAt: doc.publishAt ?? null, status: doc.status };
}

export async function getPaymentDetail(id: string) {
  const doc = await Payment.findById(id).lean();
  if (!doc) throw new AdminError('Payment not found', 404);
  return publicPayment(doc as unknown as Parameters<typeof publicPayment>[0]);
}

export async function listAudit(query: { page: number; limit: number; search?: string; action?: string }) {
  const filter: Record<string, unknown> = {};
  if (query.action) filter.action = query.action;
  if (query.search) {
    const rx = { $regex: escapeRegExp(query.search), $options: 'i' };
    filter.$or = [{ actorEmail: rx }, { action: rx }, { targetType: rx }];
  }
  const docs = await AuditLog.find(filter).sort({ createdAt: -1 }).lean();
  return paginate(docs.map((a) => ({ id: String(a._id), actor: a.actor, actorEmail: a.actorEmail, action: a.action, targetType: a.targetType, targetId: a.targetId, previousValue: a.previousValue, newValue: a.newValue, at: a.createdAt })), query.page, query.limit);
}

export async function reportsSummary() {
  const [students, questions, publishedExams, pendingGradings, successfulPayments, aiUsage] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    Question.countDocuments({}),
    Exam.countDocuments({ status: 'published' }),
    Evaluation.countDocuments({ status: { $in: ['queued', 'processing', 'needs_review', 'failed'] } }),
    Payment.find({ status: 'successful' }).select('amountBdt').lean(),
    AiUsage.find({}).select('requests').lean().catch(() => [] as unknown[]),
  ]);
  const revenueBdt = successfulPayments.reduce((a, p) => a + p.amountBdt, 0);
  void aiUsage;
  const usageAgg = await AiUsage.aggregate([
    { $group: { _id: '$feature', requests: { $sum: 1 }, succeeded: { $sum: { $cond: [{ $eq: ['$status', 'succeeded'] }, 1, 0] } }, failed: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } }, inputTokens: { $sum: '$inputTokens' }, outputTokens: { $sum: '$outputTokens' }, costUsd: { $sum: '$estimatedCostUsd' } } },
  ]);
  return {
    students, questions, publishedExams, pendingGradings, revenueBdt,
    successfulPayments: successfulPayments.length,
    aiUsageByFeature: usageAgg,
  };
}
