import { Chapter } from '../curriculum/chapter.model';
import { Class } from '../curriculum/class.model';
import { CurriculumVersion } from '../curriculum/curriculum-version.model';
import { Subject } from '../curriculum/subject.model';
import { Topic } from '../curriculum/topic.model';
import { AdminError, escapeRegExp, paginate, writeAudit, type Paginated } from '../../shared/admin';
import { Question, type QuestionDocument, type QuestionStatus } from './question.model';
import {
  validateImportRow,
  validateQuestionShape,
  type CreateQuestionInput,
  type UpdateQuestionInput,
} from './question.validation';

export function toPublicQuestion(doc: QuestionDocument) {
  return {
    id: String(doc._id),
    type: doc.type,
    status: doc.status,
    source: doc.source,
    classId: String(doc.classRef),
    curriculumVersionId: String(doc.curriculumVersion),
    subjectId: String(doc.subject),
    chapterId: doc.chapter ? String(doc.chapter) : null,
    topicId: doc.topic ? String(doc.topic) : null,
    text: doc.text,
    difficulty: doc.difficulty,
    totalMarks: doc.totalMarks,
    language: doc.language,
    explanation: doc.explanation,
    options: doc.options,
    correctOptions: doc.correctOptions,
    multipleSelect: doc.multipleSelect,
    passage: doc.passage,
    creativeParts: doc.creativeParts,
    modelAnswer: doc.modelAnswer,
    rubric: doc.rubric,
    rubricVersion: doc.rubricVersion,
    commonMistakes: doc.commonMistakes,
    evaluationInstructions: doc.evaluationInstructions,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

/** Validate the academic parent chain exists and is consistent. */
async function assertAcademicChain(input: { classId: string; curriculumVersionId: string; subjectId: string; chapterId?: string; topicId?: string }): Promise<void> {
  const [cls, cur, sub] = await Promise.all([
    Class.findById(input.classId).select('_id'),
    CurriculumVersion.findById(input.curriculumVersionId).select('_id class isActive'),
    Subject.findById(input.subjectId).select('_id curriculumVersion isActive'),
  ]);
  if (!cls) throw new AdminError('Class not found', 404);
  if (!cur) throw new AdminError('Curriculum version not found', 404);
  if (String(cur.class) !== input.classId) throw new AdminError('Curriculum version does not belong to the selected class', 422);
  if (!sub) throw new AdminError('Subject not found', 404);
  if (String(sub.curriculumVersion) !== input.curriculumVersionId) throw new AdminError('Subject does not belong to the selected curriculum version', 422);
  if (input.chapterId) {
    const ch = await Chapter.findById(input.chapterId).select('_id subject');
    if (!ch) throw new AdminError('Chapter not found', 404);
    if (String(ch.subject) !== input.subjectId) throw new AdminError('Chapter does not belong to the selected subject', 422);
  }
  if (input.topicId) {
    const tp = await Topic.findById(input.topicId).select('_id chapter');
    if (!tp) throw new AdminError('Topic not found', 404);
    if (input.chapterId && String(tp.chapter) !== input.chapterId) throw new AdminError('Topic does not belong to the selected chapter', 422);
  }
}

const ALLOWED_TRANSITIONS: Record<QuestionStatus, QuestionStatus[]> = {
  draft: ['pending', 'approved', 'archived'],
  pending: ['approved', 'draft', 'archived'],
  approved: ['published', 'draft', 'archived'],
  published: ['archived'],
  archived: ['draft'],
};

export function assertStatusTransition(from: QuestionStatus, to: QuestionStatus): void {
  if (from === to) return;
  if (!ALLOWED_TRANSITIONS[from].includes(to)) {
    throw new AdminError(`Invalid question status transition: ${from} → ${to}`, 409);
  }
}

export async function createQuestion(input: CreateQuestionInput, actor: { actorId: string; actorEmail: string }) {
  const shapeErrors = validateQuestionShape(input);
  if (shapeErrors.length) throw new AdminError(shapeErrors[0], 422);
  await assertAcademicChain(input);
  const doc = await Question.create({
    type: input.type,
    status: input.status ?? 'draft',
    source: 'manual',
    classRef: input.classId,
    curriculumVersion: input.curriculumVersionId,
    subject: input.subjectId,
    chapter: input.chapterId ?? null,
    topic: input.topicId ?? null,
    text: input.text,
    difficulty: input.difficulty,
    totalMarks: input.totalMarks,
    language: input.language,
    explanation: input.explanation,
    options: input.options,
    correctOptions: input.correctOptions,
    multipleSelect: input.multipleSelect ?? false,
    passage: input.passage,
    creativeParts: input.creativeParts,
    modelAnswer: input.modelAnswer,
    rubric: input.rubric,
    commonMistakes: input.commonMistakes,
    evaluationInstructions: input.evaluationInstructions,
    createdBy: actor.actorId,
  });
  await writeAudit({ ...actor, action: 'question.created', targetType: 'Question', targetId: String(doc._id), newValue: { type: doc.type, status: doc.status } });
  return toPublicQuestion(doc);
}

export async function listQuestions(query: {
  page: number; limit: number; search?: string; type?: string; status?: string; difficulty?: string; classId?: string; subjectId?: string; chapterId?: string;
}): Promise<Paginated<ReturnType<typeof toPublicQuestion>>> {
  const filter: Record<string, unknown> = {};
  if (query.type) filter.type = query.type;
  if (query.status) filter.status = query.status;
  if (query.difficulty) filter.difficulty = query.difficulty;
  if (query.classId) filter.classRef = query.classId;
  if (query.subjectId) filter.subject = query.subjectId;
  if (query.chapterId) filter.chapter = query.chapterId;
  if (query.search) filter.text = { $regex: escapeRegExp(query.search), $options: 'i' };
  const docs = await Question.find(filter).sort({ createdAt: -1 }).lean();
  return paginate(docs.map((d) => toPublicQuestion(d as unknown as QuestionDocument)), query.page, query.limit);
}

export async function getQuestion(id: string) {
  const doc = await Question.findById(id);
  if (!doc) throw new AdminError('Question not found', 404);
  return doc;
}

export async function updateQuestion(id: string, input: UpdateQuestionInput, actor: { actorId: string; actorEmail: string }) {
  const doc = await getQuestion(id);
  const previous = { status: doc.status, totalMarks: doc.totalMarks };
  if (input.status) {
    assertStatusTransition(doc.status, input.status);
    doc.status = input.status;
  }
  const merged = {
    type: doc.type,
    totalMarks: input.totalMarks ?? doc.totalMarks,
    options: input.options ?? doc.options,
    correctOptions: input.correctOptions ?? doc.correctOptions,
    multipleSelect: input.multipleSelect ?? doc.multipleSelect,
    creativeParts: input.creativeParts ?? doc.creativeParts,
    modelAnswer: input.modelAnswer ?? doc.modelAnswer,
    rubric: doc.rubric?.map((r: { text: string; marks: number; alternative?: string }) => ({ text: r.text, marks: r.marks })),
  };
  const shapeErrors = validateQuestionShape(merged);
  if (shapeErrors.length) throw new AdminError(shapeErrors[0], 422);
  for (const [k, v] of Object.entries(input)) {
    if (v !== undefined) (doc as unknown as Record<string, unknown>)[k] = v;
  }
  await doc.save();
  await writeAudit({ ...actor, action: 'question.updated', targetType: 'Question', targetId: id, previousValue: previous, newValue: { status: doc.status, totalMarks: doc.totalMarks } });
  return toPublicQuestion(doc);
}

export async function setQuestionStatus(id: string, status: QuestionStatus, actor: { actorId: string; actorEmail: string }) {
  const doc = await getQuestion(id);
  assertStatusTransition(doc.status, status);
  const previous = doc.status;
  doc.status = status;
  await doc.save();
  await writeAudit({ ...actor, action: `question.${status}`, targetType: 'Question', targetId: id, previousValue: previous, newValue: status });
  return toPublicQuestion(doc);
}

export async function duplicateQuestion(id: string, actor: { actorId: string; actorEmail: string }) {
  const doc = await getQuestion(id);
  const raw = doc.toObject() as Record<string, unknown>;
  delete raw._id; delete raw.createdAt; delete raw.updatedAt;
  const copy = await Question.create({ ...raw, status: 'draft', text: `${doc.text} (copy)`, createdBy: actor.actorId });
  await writeAudit({ ...actor, action: 'question.duplicated', targetType: 'Question', targetId: String(copy._id), newValue: { from: id } });
  return toPublicQuestion(copy);
}

/** Archive (never hard-delete referenced questions). */
export async function archiveQuestion(id: string, actor: { actorId: string; actorEmail: string }) {
  return setQuestionStatus(id, 'archived', actor);
}

export async function updateRubric(
  id: string,
  input: { modelAnswer?: string; rubric: { text: string; marks: number; alternative?: string }[]; commonMistakes?: string; evaluationInstructions?: string },
  actor: { actorId: string; actorEmail: string },
) {
  const doc = await getQuestion(id);
  if (doc.type !== 'written' && doc.type !== 'short') throw new AdminError('Rubrics apply to written/short questions', 422);
  const total = input.rubric.reduce((a, r) => a + r.marks, 0);
  if (doc.type === 'written' && total !== doc.totalMarks) {
    throw new AdminError(`Rubric marks (${total}) must equal totalMarks (${doc.totalMarks})`, 422);
  }
  const previous = { rubricVersion: doc.rubricVersion, rubric: doc.rubric };
  doc.rubric = input.rubric;
  if (input.modelAnswer !== undefined) doc.modelAnswer = input.modelAnswer;
  if (input.commonMistakes !== undefined) doc.commonMistakes = input.commonMistakes;
  if (input.evaluationInstructions !== undefined) doc.evaluationInstructions = input.evaluationInstructions;
  doc.rubricVersion += 1; // versioned: old attempts keep their snapshot basis
  await doc.save();
  await writeAudit({ ...actor, action: 'question.rubric.updated', targetType: 'Question', targetId: id, previousValue: previous, newValue: { rubricVersion: doc.rubricVersion, rubric: doc.rubric } });
  return toPublicQuestion(doc);
}

export async function bulkImport(
  chain: { classId: string; curriculumVersionId: string; subjectId: string; chapterId?: string; topicId?: string },
  rows: Record<string, unknown>[],
  actor: { actorId: string; actorEmail: string },
) {
  await assertAcademicChain(chain);
  const results = rows.map((row, i) => ({ row: i + 1, ...validateImportRow(row) }));
  const valid = results.filter((r) => r.valid);
  const created: string[] = [];
  for (const r of valid) {
    const d = r.data as { type: never; text: string; totalMarks: number; options?: string[]; correctOptions?: number[] };
    const doc = await Question.create({
      type: d.type, status: 'draft', source: 'import',
      classRef: chain.classId, curriculumVersion: chain.curriculumVersionId, subject: chain.subjectId,
      chapter: chain.chapterId ?? null, topic: chain.topicId ?? null,
      text: d.text, totalMarks: d.totalMarks, difficulty: 'easy', language: 'bn',
      options: d.options, correctOptions: d.correctOptions, createdBy: actor.actorId,
    });
    created.push(String(doc._id));
  }
  await writeAudit({ ...actor, action: 'question.bulk_import', targetType: 'Question', newValue: { imported: created.length, rejected: results.length - valid.length } });
  return { imported: created.length, rejected: results.length - valid.length, ids: created, rows: results.map(({ row, valid: v, errors }) => ({ row, valid: v, errors })) };
}
