import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { fail, ok } from '../../shared/response';
import { parseInput } from '../../shared/validation';
import {
  CurriculumError,
  createChapter,
  createClass,
  createCurriculumVersion,
  createSubject,
  createTopic,
  listChapters,
  listClasses,
  listCurriculumVersions,
  listSubjects,
  listTopics,
  updateChapter,
  updateClass,
  updateCurriculumVersion,
  updateSubject,
  updateTopic,
} from './curriculum.service';
import {
  chapterIdParam,
  classIdParam,
  createChapterSchema,
  createClassSchema,
  createCurriculumVersionSchema,
  createSubjectSchema,
  createTopicSchema,
  curriculumVersionIdParam,
  listQuerySchema,
  subjectIdParam,
  subjectsListQuerySchema,
  topicIdParam,
  updateSchema,
} from './curriculum.validation';

function parseOr400<T>(schema: z.ZodType<T>, input: unknown, res: Response): T | undefined {
  const { data, message } = parseInput(schema, input);
  if (data === undefined) {
    res.status(400).json(fail(message as string));
    return undefined;
  }
  return data;
}

async function sendResult<T>(
  res: Response,
  next: NextFunction,
  status: number,
  fn: () => Promise<T>
): Promise<void> {
  try {
    res.status(status).json(ok(await fn()));
  } catch (err) {
    if (err instanceof CurriculumError) {
      res.status(err.status).json(fail(err.message));
      return;
    }
    next(err);
  }
}

export const curriculumHandlers = {
  async handleListClasses(req: Request, res: Response, next: NextFunction): Promise<void> {
    const query = parseOr400(listQuerySchema, req.query, res);
    if (!query) return;
    await sendResult(res, next, 200, () =>
      listClasses(query.page, query.limit, query.includeInactive)
    );
  },

  async handleListCurriculumVersions(req: Request, res: Response, next: NextFunction): Promise<void> {
    const classId = parseOr400(classIdParam, req.params.classId, res);
    if (!classId) return;
    const query = parseOr400(listQuerySchema, req.query, res);
    if (!query) return;
    await sendResult(res, next, 200, () =>
      listCurriculumVersions(classId, query.page, query.limit, query.includeInactive)
    );
  },

  async handleListSubjects(req: Request, res: Response, next: NextFunction): Promise<void> {
    const query = parseOr400(subjectsListQuerySchema, req.query, res);
    if (!query) return;
    await sendResult(res, next, 200, () =>
      listSubjects(query.classId, query.curriculumVersionId, query.page, query.limit, query.includeInactive)
    );
  },

  async handleListChapters(req: Request, res: Response, next: NextFunction): Promise<void> {
    const subjectId = parseOr400(subjectIdParam, req.params.subjectId, res);
    if (!subjectId) return;
    const query = parseOr400(listQuerySchema, req.query, res);
    if (!query) return;
    await sendResult(res, next, 200, () =>
      listChapters(subjectId, query.page, query.limit, query.includeInactive)
    );
  },

  async handleListTopics(req: Request, res: Response, next: NextFunction): Promise<void> {
    const chapterId = parseOr400(chapterIdParam, req.params.chapterId, res);
    if (!chapterId) return;
    const query = parseOr400(listQuerySchema, req.query, res);
    if (!query) return;
    await sendResult(res, next, 200, () =>
      listTopics(chapterId, query.page, query.limit, query.includeInactive)
    );
  },

  async handleCreateClass(req: Request, res: Response, next: NextFunction): Promise<void> {
    const body = parseOr400(createClassSchema, req.body, res);
    if (!body) return;
    await sendResult(res, next, 201, () => createClass(body));
  },

  async handleCreateCurriculumVersion(req: Request, res: Response, next: NextFunction): Promise<void> {
    const body = parseOr400(createCurriculumVersionSchema, req.body, res);
    if (!body) return;
    await sendResult(res, next, 201, () => createCurriculumVersion(body));
  },

  async handleCreateSubject(req: Request, res: Response, next: NextFunction): Promise<void> {
    const body = parseOr400(createSubjectSchema, req.body, res);
    if (!body) return;
    await sendResult(res, next, 201, () => createSubject(body));
  },

  async handleCreateChapter(req: Request, res: Response, next: NextFunction): Promise<void> {
    const body = parseOr400(createChapterSchema, req.body, res);
    if (!body) return;
    await sendResult(res, next, 201, () => createChapter(body));
  },

  async handleCreateTopic(req: Request, res: Response, next: NextFunction): Promise<void> {
    const body = parseOr400(createTopicSchema, req.body, res);
    if (!body) return;
    await sendResult(res, next, 201, () => createTopic(body));
  },

  async handleUpdateClass(req: Request, res: Response, next: NextFunction): Promise<void> {
    const id = parseOr400(classIdParam, req.params.classId, res);
    if (!id) return;
    const body = parseOr400(updateSchema, req.body, res);
    if (!body) return;
    await sendResult(res, next, 200, () => updateClass(id, body));
  },

  async handleUpdateCurriculumVersion(req: Request, res: Response, next: NextFunction): Promise<void> {
    const id = parseOr400(curriculumVersionIdParam, req.params.curriculumVersionId, res);
    if (!id) return;
    const body = parseOr400(updateSchema, req.body, res);
    if (!body) return;
    await sendResult(res, next, 200, () => updateCurriculumVersion(id, body));
  },

  async handleUpdateSubject(req: Request, res: Response, next: NextFunction): Promise<void> {
    const id = parseOr400(subjectIdParam, req.params.subjectId, res);
    if (!id) return;
    const body = parseOr400(updateSchema, req.body, res);
    if (!body) return;
    await sendResult(res, next, 200, () => updateSubject(id, body));
  },

  async handleUpdateChapter(req: Request, res: Response, next: NextFunction): Promise<void> {
    const id = parseOr400(chapterIdParam, req.params.chapterId, res);
    if (!id) return;
    const body = parseOr400(updateSchema, req.body, res);
    if (!body) return;
    await sendResult(res, next, 200, () => updateChapter(id, body));
  },

  async handleUpdateTopic(req: Request, res: Response, next: NextFunction): Promise<void> {
    const id = parseOr400(topicIdParam, req.params.topicId, res);
    if (!id) return;
    const body = parseOr400(updateSchema, req.body, res);
    if (!body) return;
    await sendResult(res, next, 200, () => updateTopic(id, body));
  },
};
