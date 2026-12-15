import { Model } from 'mongoose';
import { Chapter, ChapterDocument } from './chapter.model';
import { Class, ClassDocument } from './class.model';
import { CurriculumVersion, CurriculumVersionDocument } from './curriculum-version.model';
import { NAME_COLLATION } from './name-collation';
import { Subject, SubjectDocument } from './subject.model';
import { Topic, TopicDocument } from './topic.model';
import {
  CreateChapterInput,
  CreateClassInput,
  CreateCurriculumVersionInput,
  CreateSubjectInput,
  CreateTopicInput,
  UpdateInput,
} from './curriculum.validation';

export class CurriculumError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'CurriculumError';
    this.status = status;
  }
}

export interface Paginated<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PublicClass {
  id: string;
  name: string;
  nameBn: string;
  order: number;
  isActive: boolean;
  description?: string;
}

export interface PublicCurriculumVersion {
  id: string;
  classId: string;
  name: string;
  nameBn: string;
  order: number;
  isActive: boolean;
  year?: number;
  language?: 'bn' | 'en';
}

export interface PublicSubject {
  id: string;
  curriculumVersionId: string;
  name: string;
  nameBn: string;
  order: number;
  isActive: boolean;
  description?: string;
  icon?: string;
}

export interface PublicChapter {
  id: string;
  subjectId: string;
  name: string;
  nameBn: string;
  order: number;
  isActive: boolean;
  chapterNumber?: number;
  description?: string;
}

export interface PublicTopic {
  id: string;
  chapterId: string;
  name: string;
  nameBn: string;
  order: number;
  isActive: boolean;
}

const CLASS_NAME_TAKEN = 'A class with this name already exists';
const VERSION_NAME_TAKEN = 'A curriculum version with this name already exists for this class';
const SUBJECT_NAME_TAKEN = 'A subject with this name already exists for this curriculum version';
const CHAPTER_NAME_TAKEN = 'A chapter with this name already exists for this subject';
const TOPIC_NAME_TAKEN = 'A topic with this name already exists for this chapter';

const SORT = { order: 1, _id: 1 } as const;

function isDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: unknown }).code === 11000
  );
}

function totalPagesOf(total: number, limit: number): number {
  return Math.ceil(total / limit);
}

function toPublicClass(doc: ClassDocument): PublicClass {
  return {
    id: String(doc._id),
    name: doc.name,
    nameBn: doc.nameBn,
    order: doc.order,
    isActive: doc.isActive,
    ...(doc.description !== undefined ? { description: doc.description } : {}),
  };
}

function toPublicVersion(doc: CurriculumVersionDocument): PublicCurriculumVersion {
  return {
    id: String(doc._id),
    classId: String(doc.class),
    name: doc.name,
    nameBn: doc.nameBn,
    order: doc.order,
    isActive: doc.isActive,
    ...(doc.year !== undefined ? { year: doc.year } : {}),
    ...(doc.language !== undefined ? { language: doc.language } : {}),
  };
}

function toPublicSubject(doc: SubjectDocument): PublicSubject {
  return {
    id: String(doc._id),
    curriculumVersionId: String(doc.curriculumVersion),
    name: doc.name,
    nameBn: doc.nameBn,
    order: doc.order,
    isActive: doc.isActive,
    ...(doc.description !== undefined ? { description: doc.description } : {}),
    ...(doc.icon !== undefined ? { icon: doc.icon } : {}),
  };
}

function toPublicChapter(doc: ChapterDocument): PublicChapter {
  return {
    id: String(doc._id),
    subjectId: String(doc.subject),
    name: doc.name,
    nameBn: doc.nameBn,
    order: doc.order,
    isActive: doc.isActive,
    ...(doc.chapterNumber !== undefined ? { chapterNumber: doc.chapterNumber } : {}),
    ...(doc.description !== undefined ? { description: doc.description } : {}),
  };
}

function toPublicTopic(doc: TopicDocument): PublicTopic {
  return {
    id: String(doc._id),
    chapterId: String(doc.chapter),
    name: doc.name,
    nameBn: doc.nameBn,
    order: doc.order,
    isActive: doc.isActive,
  };
}

/**
 * Parent lookup for **writes**: the *direct* parent must exist (404) and be
 * active (409) so staff cannot create directly under a deactivated parent.
 * Ancestors above the direct parent are not resolved (the API takes only the
 * direct parent id — see API_CONTRACTS visibility rule). Staff-only context,
 * so the inactive/missing distinction leaks nothing.
 */
async function requireActiveParent<T extends { isActive: boolean }>(
  model: Model<T>,
  id: string,
  label: string
): Promise<T> {
  const doc = await model.findById(id);
  if (doc === null) {
    throw new CurriculumError(`${label} not found`, 404);
  }
  if (!doc.isActive) {
    throw new CurriculumError(`${label} is inactive`, 409);
  }
  return doc;
}

/**
 * Parent lookup for **public reads**: missing and inactive are the same 404 —
 * an inactive record must be indistinguishable from a nonexistent one.
 * Exception (Phase 3.1.2): staff callers using `includeInactive=true` only
 * need the parent to *exist*, so an inactive parent is allowed (404 still
 * applies when it does not exist).
 */
async function requireVisibleParent<T extends { isActive: boolean }>(
  model: Model<T>,
  id: string,
  label: string,
  includeInactive = false
): Promise<T> {
  const doc = await model.findById(id);
  if (doc === null || (!includeInactive && !doc.isActive)) {
    throw new CurriculumError(`${label} not found`, 404);
  }
  return doc;
}

// ---------------------------------------------------------------------------
// Reads (public, active-only by default; staff may pass includeInactive=true)
// ---------------------------------------------------------------------------

export async function listClasses(
  page: number,
  limit: number,
  includeInactive: boolean
): Promise<Paginated<PublicClass>> {
  const filter = includeInactive ? {} : { isActive: true };
  const [docs, total] = await Promise.all([
    Class.find(filter).sort(SORT).skip((page - 1) * limit).limit(limit).exec(),
    Class.countDocuments(filter).exec(),
  ]);
  return { items: docs.map(toPublicClass), page, limit, total, totalPages: totalPagesOf(total, limit) };
}

export async function listCurriculumVersions(
  classId: string,
  page: number,
  limit: number,
  includeInactive: boolean
): Promise<Paginated<PublicCurriculumVersion>> {
  await requireVisibleParent(Class, classId, 'Class', includeInactive);
  const filter = includeInactive ? { class: classId } : { class: classId, isActive: true };
  const [docs, total] = await Promise.all([
    CurriculumVersion.find(filter).sort(SORT).skip((page - 1) * limit).limit(limit).exec(),
    CurriculumVersion.countDocuments(filter).exec(),
  ]);
  return { items: docs.map(toPublicVersion), page, limit, total, totalPages: totalPagesOf(total, limit) };
}

export async function listSubjects(
  classId: string,
  curriculumVersionId: string,
  page: number,
  limit: number,
  includeInactive: boolean
): Promise<Paginated<PublicSubject>> {
  await requireVisibleParent(Class, classId, 'Class', includeInactive);
  const version = await requireVisibleParent(
    CurriculumVersion,
    curriculumVersionId,
    'Curriculum version',
    includeInactive
  );
  if (String(version.class) !== classId.toLowerCase()) {
    throw new CurriculumError('Curriculum version not found', 404);
  }
  const filter = includeInactive
    ? { curriculumVersion: curriculumVersionId }
    : { curriculumVersion: curriculumVersionId, isActive: true };
  const [docs, total] = await Promise.all([
    Subject.find(filter).sort(SORT).skip((page - 1) * limit).limit(limit).exec(),
    Subject.countDocuments(filter).exec(),
  ]);
  return { items: docs.map(toPublicSubject), page, limit, total, totalPages: totalPagesOf(total, limit) };
}

export async function listChapters(
  subjectId: string,
  page: number,
  limit: number,
  includeInactive: boolean
): Promise<Paginated<PublicChapter>> {
  await requireVisibleParent(Subject, subjectId, 'Subject', includeInactive);
  const filter = includeInactive ? { subject: subjectId } : { subject: subjectId, isActive: true };
  const [docs, total] = await Promise.all([
    Chapter.find(filter).sort(SORT).skip((page - 1) * limit).limit(limit).exec(),
    Chapter.countDocuments(filter).exec(),
  ]);
  return { items: docs.map(toPublicChapter), page, limit, total, totalPages: totalPagesOf(total, limit) };
}

export async function listTopics(
  chapterId: string,
  page: number,
  limit: number,
  includeInactive: boolean
): Promise<Paginated<PublicTopic>> {
  await requireVisibleParent(Chapter, chapterId, 'Chapter', includeInactive);
  const filter = includeInactive ? { chapter: chapterId } : { chapter: chapterId, isActive: true };
  const [docs, total] = await Promise.all([
    Topic.find(filter).sort(SORT).skip((page - 1) * limit).limit(limit).exec(),
    Topic.countDocuments(filter).exec(),
  ]);
  return { items: docs.map(toPublicTopic), page, limit, total, totalPages: totalPagesOf(total, limit) };
}

// ---------------------------------------------------------------------------
// Creates (staff/admin; parent must exist and be active; name unique in scope)
// ---------------------------------------------------------------------------

export async function createClass(input: CreateClassInput): Promise<PublicClass> {
  const existing = await Class.findOne({ name: input.name }).collation(NAME_COLLATION);
  if (existing !== null) {
    throw new CurriculumError(CLASS_NAME_TAKEN, 409);
  }
  try {
    const doc = await Class.create({ name: input.name, nameBn: input.nameBn, order: input.order, description: input.description });
    return toPublicClass(doc);
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new CurriculumError(CLASS_NAME_TAKEN, 409);
    }
    throw err;
  }
}

export async function createCurriculumVersion(
  input: CreateCurriculumVersionInput
): Promise<PublicCurriculumVersion> {
  await requireActiveParent(Class, input.classId, 'Class');
  const existing = await CurriculumVersion.findOne({ class: input.classId, name: input.name }).collation(
    NAME_COLLATION
  );
  if (existing !== null) {
    throw new CurriculumError(VERSION_NAME_TAKEN, 409);
  }
  try {
    const doc = await CurriculumVersion.create({
      class: input.classId,
      name: input.name,
      nameBn: input.nameBn,
      order: input.order,
      year: input.year,
      language: input.language,
    });
    return toPublicVersion(doc);
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new CurriculumError(VERSION_NAME_TAKEN, 409);
    }
    throw err;
  }
}

export async function createSubject(input: CreateSubjectInput): Promise<PublicSubject> {
  await requireActiveParent(CurriculumVersion, input.curriculumVersionId, 'Curriculum version');
  const existing = await Subject.findOne({
    curriculumVersion: input.curriculumVersionId,
    name: input.name,
  }).collation(NAME_COLLATION);
  if (existing !== null) {
    throw new CurriculumError(SUBJECT_NAME_TAKEN, 409);
  }
  try {
    const doc = await Subject.create({
      curriculumVersion: input.curriculumVersionId,
      name: input.name,
      nameBn: input.nameBn,
      order: input.order,
      description: input.description,
      icon: input.icon,
    });
    return toPublicSubject(doc);
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new CurriculumError(SUBJECT_NAME_TAKEN, 409);
    }
    throw err;
  }
}

export async function createChapter(input: CreateChapterInput): Promise<PublicChapter> {
  await requireActiveParent(Subject, input.subjectId, 'Subject');
  const existing = await Chapter.findOne({ subject: input.subjectId, name: input.name }).collation(
    NAME_COLLATION
  );
  if (existing !== null) {
    throw new CurriculumError(CHAPTER_NAME_TAKEN, 409);
  }
  try {
    const doc = await Chapter.create({
      subject: input.subjectId,
      name: input.name,
      nameBn: input.nameBn,
      order: input.order,
      chapterNumber: input.chapterNumber,
      description: input.description,
    });
    return toPublicChapter(doc);
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new CurriculumError(CHAPTER_NAME_TAKEN, 409);
    }
    throw err;
  }
}

export async function createTopic(input: CreateTopicInput): Promise<PublicTopic> {
  await requireActiveParent(Chapter, input.chapterId, 'Chapter');
  const existing = await Topic.findOne({ chapter: input.chapterId, name: input.name }).collation(
    NAME_COLLATION
  );
  if (existing !== null) {
    throw new CurriculumError(TOPIC_NAME_TAKEN, 409);
  }
  try {
    const doc = await Topic.create({
      chapter: input.chapterId,
      name: input.name,
      nameBn: input.nameBn,
      order: input.order,
    });
    return toPublicTopic(doc);
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new CurriculumError(TOPIC_NAME_TAKEN, 409);
    }
    throw err;
  }
}

// ---------------------------------------------------------------------------
// Updates (staff/admin; found regardless of isActive so PATCH can reactivate;
// parent refs immutable; name uniqueness re-checked excluding the record itself)
// ---------------------------------------------------------------------------

export async function updateClass(id: string, patch: UpdateInput): Promise<PublicClass> {
  const doc = await Class.findById(id);
  if (doc === null) {
    throw new CurriculumError('Class not found', 404);
  }
  if (patch.name !== undefined) {
    const existing = await Class.findOne({ name: patch.name, _id: { $ne: id } }).collation(
      NAME_COLLATION
    );
    if (existing !== null) {
      throw new CurriculumError(CLASS_NAME_TAKEN, 409);
    }
  }
  applyPatch(doc, patch);
  try {
    await doc.save();
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new CurriculumError(CLASS_NAME_TAKEN, 409);
    }
    throw err;
  }
  return toPublicClass(doc);
}

export async function updateCurriculumVersion(
  id: string,
  patch: UpdateInput
): Promise<PublicCurriculumVersion> {
  const doc = await CurriculumVersion.findById(id);
  if (doc === null) {
    throw new CurriculumError('Curriculum version not found', 404);
  }
  if (patch.name !== undefined) {
    const existing = await CurriculumVersion.findOne({
      class: doc.class,
      name: patch.name,
      _id: { $ne: id },
    }).collation(NAME_COLLATION);
    if (existing !== null) {
      throw new CurriculumError(VERSION_NAME_TAKEN, 409);
    }
  }
  applyPatch(doc, patch);
  try {
    await doc.save();
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new CurriculumError(VERSION_NAME_TAKEN, 409);
    }
    throw err;
  }
  return toPublicVersion(doc);
}

export async function updateSubject(id: string, patch: UpdateInput): Promise<PublicSubject> {
  const doc = await Subject.findById(id);
  if (doc === null) {
    throw new CurriculumError('Subject not found', 404);
  }
  if (patch.name !== undefined) {
    const existing = await Subject.findOne({
      curriculumVersion: doc.curriculumVersion,
      name: patch.name,
      _id: { $ne: id },
    }).collation(NAME_COLLATION);
    if (existing !== null) {
      throw new CurriculumError(SUBJECT_NAME_TAKEN, 409);
    }
  }
  applyPatch(doc, patch);
  try {
    await doc.save();
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new CurriculumError(SUBJECT_NAME_TAKEN, 409);
    }
    throw err;
  }
  return toPublicSubject(doc);
}

export async function updateChapter(id: string, patch: UpdateInput): Promise<PublicChapter> {
  const doc = await Chapter.findById(id);
  if (doc === null) {
    throw new CurriculumError('Chapter not found', 404);
  }
  if (patch.name !== undefined) {
    const existing = await Chapter.findOne({ subject: doc.subject, name: patch.name, _id: { $ne: id } }).collation(
      NAME_COLLATION
    );
    if (existing !== null) {
      throw new CurriculumError(CHAPTER_NAME_TAKEN, 409);
    }
  }
  applyPatch(doc, patch);
  try {
    await doc.save();
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new CurriculumError(CHAPTER_NAME_TAKEN, 409);
    }
    throw err;
  }
  return toPublicChapter(doc);
}

export async function updateTopic(id: string, patch: UpdateInput): Promise<PublicTopic> {
  const doc = await Topic.findById(id);
  if (doc === null) {
    throw new CurriculumError('Topic not found', 404);
  }
  if (patch.name !== undefined) {
    const existing = await Topic.findOne({ chapter: doc.chapter, name: patch.name, _id: { $ne: id } }).collation(
      NAME_COLLATION
    );
    if (existing !== null) {
      throw new CurriculumError(TOPIC_NAME_TAKEN, 409);
    }
  }
  applyPatch(doc, patch);
  try {
    await doc.save();
  } catch (err) {
    if (isDuplicateKeyError(err)) {
      throw new CurriculumError(TOPIC_NAME_TAKEN, 409);
    }
    throw err;
  }
  return toPublicTopic(doc);
}

function applyPatch(
  doc: {
    name: string; nameBn: string; order: number; isActive: boolean;
    description?: string; icon?: string; chapterNumber?: number; year?: number; language?: 'bn' | 'en';
  },
  patch: UpdateInput
): void {
  if (patch.name !== undefined) doc.name = patch.name;
  if (patch.nameBn !== undefined) doc.nameBn = patch.nameBn;
  if (patch.order !== undefined) doc.order = patch.order;
  if (patch.isActive !== undefined) doc.isActive = patch.isActive;
  if (patch.description !== undefined) doc.description = patch.description;
  if (patch.icon !== undefined) doc.icon = patch.icon;
  if (patch.chapterNumber !== undefined) doc.chapterNumber = patch.chapterNumber;
  if (patch.year !== undefined) doc.year = patch.year;
  if (patch.language !== undefined) doc.language = patch.language;
}
