import type { AppConfig } from '../../config/env';
import { AdminError, escapeRegExp, paginate, writeAudit, type Paginated } from '../../shared/admin';
import { gradeWrittenAnswerWithAi } from '../ai/ai.service';
import { Question } from '../questions/question.model';
import { isEligibleForAiGrading } from '../questions/question.validation';
import { Evaluation, canTransitionEvaluation, type EvaluationDocument, type EvaluationStatus } from './grading.model';
import type { CreateEvaluationInput } from './grading.validation.types';
import { User } from '../users/user.model';
import { Exam } from '../exams/exam.model';
import { Subject } from '../curriculum/subject.model';

export function toPublicEvaluation(doc: EvaluationDocument) {
  return {
    id: String(doc._id),
    studentId: String(doc.student),
    examId: doc.exam ? String(doc.exam) : null,
    questionId: String(doc.question),
    rubricVersion: doc.rubricVersion,
    maxMarks: doc.maxMarks,
    status: doc.status,
    aiResult: doc.aiResult ?? null,
    review: doc.review ?? null,
    reviewReason: doc.reviewReason,
    attempts: doc.attempts,
    submittedAt: doc.submittedAt,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

async function getEvaluationDoc(id: string) {
  const doc = await Evaluation.findById(id);
  if (!doc) throw new AdminError('Evaluation not found', 404);
  return doc;
}

function assertTransition(from: EvaluationStatus, to: EvaluationStatus) {
  if (!canTransitionEvaluation(from, to)) throw new AdminError(`Invalid evaluation transition: ${from} → ${to}`, 409);
}

export async function createEvaluation(input: CreateEvaluationInput, actor: { actorId: string; actorEmail: string }) {
  const question = await Question.findById(input.questionId);
  if (!question) throw new AdminError('Question not found', 404);
  if (!isEligibleForAiGrading({ type: question.type, modelAnswer: question.modelAnswer, rubric: question.rubric, totalMarks: question.totalMarks })) {
    throw new AdminError('Question is not eligible for AI grading: model answer and rubric are required first', 422);
  }
  const doc = await Evaluation.create({
    student: input.studentId,
    exam: input.examId ?? null,
    question: input.questionId,
    rubricVersion: question.rubricVersion,
    maxMarks: question.totalMarks,
    answerImageRef: input.answerImageRef,
    status: 'queued',
    submittedAt: new Date(),
  });
  await writeAudit({ ...actor, action: 'evaluation.created', targetType: 'Evaluation', targetId: String(doc._id) });
  return toPublicEvaluation(doc);
}

/** Add human-readable names for admin display (student/exam/subject/question). */
async function enrichEvaluations(docs: EvaluationDocument[]) {
  const base = docs.map(toPublicEvaluation);
  const studentIds = [...new Set(base.map((b) => b.studentId))];
  const examIds = [...new Set(base.map((b) => b.examId).filter(Boolean))] as string[];
  const questionIds = [...new Set(base.map((b) => b.questionId))];
  const [users, exams, questions] = await Promise.all([
    User.find({ _id: { $in: studentIds } }).select('name email').lean(),
    examIds.length ? Exam.find({ _id: { $in: examIds } }).select('title').lean() : Promise.resolve([]),
    Question.find({ _id: { $in: questionIds } }).select('text subject').lean(),
  ]);
  const subjectIds = [...new Set(questions.map((q) => String(q.subject)))];
  const subjects = subjectIds.length ? await Subject.find({ _id: { $in: subjectIds } }).select('nameBn name').lean() : [];
  const userById = new Map(users.map((u) => [String(u._id), (u as { name?: string }).name || (u as { email: string }).email]));
  const examById = new Map(exams.map((e) => [String(e._id), e.title]));
  const questionById = new Map(questions.map((q) => [String(q._id), q]));
  const subjectById = new Map(subjects.map((s) => [String(s._id), s.nameBn || s.name]));
  return base.map((b) => {
    const q = questionById.get(b.questionId);
    return {
      ...b,
      studentName: userById.get(b.studentId) ?? 'Unknown student',
      examTitle: b.examId ? (examById.get(b.examId) ?? 'Unknown exam') : 'Written practice',
      subjectName: q ? (subjectById.get(String(q.subject)) ?? 'Subject') : 'Subject',
      questionText: q ? String(q.text) : '',
    };
  });
}

export async function listEvaluations(query: { page: number; limit: number; status?: string }) {
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  const docs = await Evaluation.find(filter).sort({ submittedAt: -1 }).lean();
  const enriched = await enrichEvaluations(docs.map((d) => d as unknown as EvaluationDocument));
  return paginate(enriched, query.page, query.limit);
}

export async function getEvaluation(id: string) {
  const [enriched] = await enrichEvaluations([await getEvaluationDoc(id)]);
  return enriched;
}

/** Run (or retry) AI grading. Original AI output is stored once created and never overwritten by reviewers. */
export async function runGrading(id: string, config: AppConfig, actor: { actorId: string; actorEmail: string }) {
  const doc = await getEvaluationDoc(id);
  if (doc.status === 'completed' && doc.aiResult) throw new AdminError('Evaluation already completed; retry would duplicate grading', 409);
  assertTransition(doc.status, 'processing');
  doc.status = 'processing';
  doc.attempts += 1;
  await doc.save();

  const question = await Question.findById(doc.question);
  if (!question) throw new AdminError('Question not found', 404);
  if (!isEligibleForAiGrading({ type: question.type, modelAnswer: question.modelAnswer, rubric: question.rubric, totalMarks: question.totalMarks })) {
    doc.status = 'failed';
    doc.reviewReason = 'Question no longer eligible for AI grading (rubric/model answer changed)';
    await doc.save();
    throw new AdminError('Question is not eligible for AI grading', 422);
  }
  try {
    const { output, needsReview, model } = await gradeWrittenAnswerWithAi(config, {
      questionId: String(question._id),
      questionText: question.text,
      modelAnswer: question.modelAnswer ?? '',
      rubric: (question.rubric ?? []).map((r: { text: string; marks: number; alternative?: string }) => ({ text: r.text, marks: r.marks, alternative: r.alternative })),
      maxMarks: question.totalMarks,
      answerImageRef: doc.answerImageRef,
    }, actor, String(doc._id));
    doc.aiResult = {
      questionId: output.question_id,
      awardedMarks: output.awarded_marks,
      maxMarks: output.max_marks,
      detectedAnswer: output.detected_answer,
      mistakes: output.mistakes,
      explanation: output.explanation,
      suggestedAnswer: output.suggested_answer,
      confidence: output.confidence,
      needsReview,
      model,
      gradedAt: new Date(),
    };
    doc.status = needsReview ? 'needs_review' : 'completed';
    doc.reviewReason = needsReview ? 'Low confidence or unreadable answer (demo threshold 0.70)' : undefined;
  } catch (err) {
    doc.status = 'failed';
    doc.reviewReason = err instanceof Error ? err.message : 'AI grading failed';
    await doc.save();
    await writeAudit({ ...actor, action: 'evaluation.failed', targetType: 'Evaluation', targetId: id, newValue: { error: doc.reviewReason } });
    throw err;
  }
  await doc.save();
  await writeAudit({ ...actor, action: 'evaluation.graded', targetType: 'Evaluation', targetId: id, newValue: { status: doc.status, awardedMarks: doc.aiResult.awardedMarks } });
  return toPublicEvaluation(doc);
}

export async function approveEvaluation(id: string, actor: { actorId: string; actorEmail: string }) {
  const doc = await getEvaluationDoc(id);
  assertTransition(doc.status, 'completed');
  const previous = doc.status;
  doc.status = 'completed';
  await doc.save();
  await writeAudit({ ...actor, action: 'evaluation.approved', targetType: 'Evaluation', targetId: id, previousValue: previous, newValue: 'completed' });
  return toPublicEvaluation(doc);
}

export async function submitManualReview(id: string, input: { awardedMarks: number; feedback: string }, actor: { actorId: string; actorEmail: string }) {
  const doc = await getEvaluationDoc(id);
  if (input.awardedMarks < 0 || input.awardedMarks > doc.maxMarks) {
    throw new AdminError(`awardedMarks must be between 0 and ${doc.maxMarks}`, 422);
  }
  const previous = doc.review ?? null;
  doc.review = { awardedMarks: input.awardedMarks, feedback: input.feedback, reviewerId: actor.actorId, reviewedAt: new Date() };
  doc.status = 'completed';
  await doc.save();
  await writeAudit({ ...actor, action: 'evaluation.manual_review', targetType: 'Evaluation', targetId: id, previousValue: previous, newValue: doc.review });
  return toPublicEvaluation(doc);
}

export async function requestResubmission(id: string, actor: { actorId: string; actorEmail: string }) {
  const doc = await getEvaluationDoc(id);
  assertTransition(doc.status, 'needs_resubmission');
  doc.status = 'needs_resubmission';
  doc.reviewReason = 'Reviewer requested a clearer answer image';
  await doc.save();
  await writeAudit({ ...actor, action: 'evaluation.resubmission_requested', targetType: 'Evaluation', targetId: id, newValue: 'needs_resubmission' });
  return toPublicEvaluation(doc);
}

export { escapeRegExp };
