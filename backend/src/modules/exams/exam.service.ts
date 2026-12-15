import { AdminError, escapeRegExp, paginate, writeAudit, type Paginated } from '../../shared/admin';
import { Question } from '../questions/question.model';
import { Exam, type ExamDocument, type ExamStatus } from './exam.model';
import { EXAM_TRANSITIONS, findUnapprovedQuestionIds, type CreateExamInput } from './exam.validation';

export function toPublicExam(doc: ExamDocument) {
  return {
    id: String(doc._id),
    title: doc.title,
    description: doc.description,
    status: doc.status,
    classId: String(doc.classRef),
    curriculumVersionId: String(doc.curriculumVersion),
    subjectId: String(doc.subject),
    chapterIds: (doc.chapters ?? []).map(String),
    topicIds: (doc.topics ?? []).map(String),
    questionTypes: doc.questionTypes,
    questionIds: (doc.questions ?? []).map(String),
    autoSelect: doc.autoSelect,
    difficultyDistribution: doc.difficultyDistribution,
    totalMarks: doc.totalMarks,
    durationMinutes: doc.durationMinutes,
    questionCount: doc.questionCount,
    startAt: doc.startAt ?? null,
    endAt: doc.endAt ?? null,
    attemptLimit: doc.attemptLimit,
    randomizeQuestions: doc.randomizeQuestions,
    randomizeOptions: doc.randomizeOptions,
    showExplanations: doc.showExplanations,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

async function assertQuestionsEligible(questionIds: string[], forPublish: boolean) {
  if (questionIds.length === 0) return;
  const docs = await Question.find({ _id: { $in: questionIds } }).select('_id status').lean();
  const byId = new Map(docs.map((d) => [String(d._id), String(d.status)]));
  const missing = questionIds.filter((id) => !byId.has(id));
  if (missing.length) throw new AdminError(`Question(s) not found: ${missing.join(', ')}`, 422);
  if (forPublish) {
    const bad = findUnapprovedQuestionIds(questionIds, byId);
    if (bad.length) throw new AdminError('Only approved/published questions may enter a published exam', 422);
  }
}

function assertTransition(from: ExamStatus, to: ExamStatus) {
  if (from === to) return;
  if (!(EXAM_TRANSITIONS[from] ?? []).includes(to)) throw new AdminError(`Invalid exam status transition: ${from} → ${to}`, 409);
}

export async function createExam(input: CreateExamInput, actor: { actorId: string; actorEmail: string }) {
  const status = input.status ?? 'draft';
  await assertQuestionsEligible(input.questionIds, status === 'published');
  if (status === 'published' && input.questionIds.length === 0 && !input.autoSelect) {
    throw new AdminError('A published exam needs at least one approved question (or auto-select enabled)', 422);
  }
  const doc = await Exam.create({
    title: input.title, description: input.description, status,
    classRef: input.classId, curriculumVersion: input.curriculumVersionId, subject: input.subjectId,
    chapters: input.chapterIds, topics: input.topicIds, questionTypes: input.questionTypes,
    questions: input.questionIds, autoSelect: input.autoSelect, difficultyDistribution: input.difficultyDistribution,
    totalMarks: input.totalMarks, durationMinutes: input.durationMinutes, questionCount: input.questionCount,
    startAt: input.startAt ? new Date(input.startAt) : null, endAt: input.endAt ? new Date(input.endAt) : null,
    attemptLimit: input.attemptLimit, randomizeQuestions: input.randomizeQuestions,
    randomizeOptions: input.randomizeOptions, showExplanations: input.showExplanations, createdBy: actor.actorId,
  });
  await writeAudit({ ...actor, action: 'exam.created', targetType: 'Exam', targetId: String(doc._id), newValue: { status } });
  return toPublicExam(doc);
}

export async function listExams(query: { page: number; limit: number; search?: string; status?: string; subjectId?: string }): Promise<Paginated<ReturnType<typeof toPublicExam>>> {
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  if (query.subjectId) filter.subject = query.subjectId;
  if (query.search) filter.title = { $regex: escapeRegExp(query.search), $options: 'i' };
  const docs = await Exam.find(filter).sort({ createdAt: -1 }).lean();
  return paginate(docs.map((d) => toPublicExam(d as unknown as ExamDocument)), query.page, query.limit);
}

async function getExamDoc(id: string) {
  const doc = await Exam.findById(id);
  if (!doc) throw new AdminError('Exam not found', 404);
  return doc;
}

export async function getExam(id: string) { return toPublicExam(await getExamDoc(id)); }

export async function updateExam(id: string, input: Partial<CreateExamInput>, actor: { actorId: string; actorEmail: string }) {
  const doc = await getExamDoc(id);
  // Published exams must not silently change questions under existing attempts.
  if (doc.status === 'published' && input.questionIds && input.questionIds.join(',') !== (doc.questions ?? []).map(String).join(',')) {
    throw new AdminError('Questions of a published exam cannot be edited; close/archive it and create a new version', 409);
  }
  if (input.status) assertTransition(doc.status, input.status);
  const targetStatus = input.status ?? doc.status;
  if (input.questionIds) await assertQuestionsEligible(input.questionIds, targetStatus === 'published');
  const previous = { status: doc.status };
  const map: Record<string, string> = { classId: 'classRef', curriculumVersionId: 'curriculumVersion', subjectId: 'subject', chapterIds: 'chapters', topicIds: 'topics', questionIds: 'questions' };
  for (const [k, v] of Object.entries(input)) {
    if (v === undefined) continue;
    (doc as unknown as Record<string, unknown>)[map[k] ?? k] = k === 'startAt' || k === 'endAt' ? (v ? new Date(v as string) : null) : v;
  }
  await doc.save();
  await writeAudit({ ...actor, action: 'exam.updated', targetType: 'Exam', targetId: id, previousValue: previous, newValue: { status: doc.status } });
  return toPublicExam(doc);
}

export async function setExamStatus(id: string, status: ExamStatus, actor: { actorId: string; actorEmail: string }) {
  const doc = await getExamDoc(id);
  assertTransition(doc.status, status);
  if (status === 'published') {
    await assertQuestionsEligible((doc.questions ?? []).map(String), true);
    if ((doc.questions ?? []).length === 0 && !doc.autoSelect) throw new AdminError('Cannot publish an exam with no questions', 422);
  }
  const previous = doc.status;
  doc.status = status;
  await doc.save();
  await writeAudit({ ...actor, action: `exam.${status}`, targetType: 'Exam', targetId: id, previousValue: previous, newValue: status });
  return toPublicExam(doc);
}
