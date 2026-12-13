import { describe, expect, it } from 'vitest';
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
} from '../src/modules/curriculum/curriculum.validation';
import { parseInput } from '../src/shared/validation';

const VALID_ID = 'a'.repeat(24);

function parse(
  schema: Parameters<typeof parseInput>[0],
  input: unknown
): { data?: unknown; message?: string } {
  return parseInput(schema, input);
}

describe('id params', () => {
  it('reports "<field> is required" for a missing id', () => {
    expect(parse(classIdParam, undefined).message).toBe('classId is required');
    expect(parse(curriculumVersionIdParam, undefined).message).toBe('curriculumVersionId is required');
    expect(parse(subjectIdParam, undefined).message).toBe('subjectId is required');
    expect(parse(chapterIdParam, undefined).message).toBe('chapterId is required');
    expect(parse(topicIdParam, undefined).message).toBe('topicId is required');
  });

  it('reports "<field> must be a valid id" for malformed ids', () => {
    expect(parse(classIdParam, 'not-an-id').message).toBe('classId must be a valid id');
    expect(parse(classIdParam, 'zzzzzzzzzzzzzzzzzzzzzzzz').message).toBe('classId must be a valid id');
    expect(parse(classIdParam, 'a'.repeat(23)).message).toBe('classId must be a valid id');
    expect(parse(chapterIdParam, 'xyz').message).toBe('chapterId must be a valid id');
  });

  it('accepts a 24-hex id (any case) unchanged', () => {
    expect(parse(classIdParam, VALID_ID).data).toBe(VALID_ID);
    expect(parse(classIdParam, 'ABCDEF0123456789ABCDEF01').data).toBe('ABCDEF0123456789ABCDEF01');
  });
});

describe('createClassSchema', () => {
  const valid = { name: 'Class 6', nameBn: 'ষষ্ঠ শ্রেণি', order: 0 };

  it('accepts a valid body', () => {
    expect(parse(createClassSchema, valid).data).toEqual(valid);
  });

  it('trims leading/trailing whitespace on name and nameBn', () => {
    const { data } = parse(createClassSchema, {
      name: '   Class 6   ',
      nameBn: '  ষষ্ঠ  ',
      order: 3,
    });
    expect(data).toEqual({ name: 'Class 6', nameBn: 'ষষ্ঠ', order: 3 });
  });

  it('rejects a missing name with "name is required"', () => {
    expect(parse(createClassSchema, { nameBn: 'x', order: 1 }).message).toBe('name is required');
  });

  it('rejects a blank name with "name must not be empty"', () => {
    expect(parse(createClassSchema, { name: '   ', nameBn: 'x', order: 1 }).message).toBe(
      'name must not be empty'
    );
  });

  it('rejects a name longer than 100 characters', () => {
    expect(
      parse(createClassSchema, { name: 'a'.repeat(101), nameBn: 'x', order: 1 }).message
    ).toBe('name must be at most 100 characters');
  });

  it('rejects a missing nameBn with "nameBn is required"', () => {
    expect(parse(createClassSchema, { name: 'x', order: 1 }).message).toBe('nameBn is required');
  });

  it('rejects a missing order with "order must be a number"', () => {
    expect(parse(createClassSchema, { name: 'x', nameBn: 'y' }).message).toBe('order must be a number');
  });

  it('rejects a non-integer, negative, or non-numeric order with field messages', () => {
    expect(parse(createClassSchema, { ...valid, order: 1.5 }).message).toBe('order must be an integer');
    expect(parse(createClassSchema, { ...valid, order: -1 }).message).toBe('order must be at least 0');
    expect(parse(createClassSchema, { ...valid, order: 'two' }).message).toBe('order must be a number');
  });

  it('rejects unknown fields (strict) — e.g. isActive on create', () => {
    expect(parse(createClassSchema, { ...valid, isActive: true }).message).toBe(
      'Unexpected field: isActive'
    );
    expect(parse(createClassSchema, { ...valid, id: VALID_ID }).message).toBe('Unexpected field: id');
  });
});

describe('create schemas for child entities', () => {
  const base = { name: 'Math', nameBn: 'গণিত', order: 1 };

  it('createCurriculumVersionSchema requires classId', () => {
    expect(parse(createCurriculumVersionSchema, base).message).toBe('classId is required');
    expect(
      parse(createCurriculumVersionSchema, { ...base, classId: 'bad' }).message
    ).toBe('classId must be a valid id');
    expect(parse(createCurriculumVersionSchema, { ...base, classId: VALID_ID }).data).toMatchObject(base);
  });

  it('createSubjectSchema requires curriculumVersionId', () => {
    expect(parse(createSubjectSchema, base).message).toBe('curriculumVersionId is required');
    expect(
      parse(createSubjectSchema, { ...base, curriculumVersionId: VALID_ID }).data
    ).toMatchObject(base);
  });

  it('createChapterSchema requires subjectId', () => {
    expect(parse(createChapterSchema, base).message).toBe('subjectId is required');
    expect(parse(createChapterSchema, { ...base, subjectId: VALID_ID }).data).toMatchObject(base);
  });

  it('createTopicSchema requires chapterId', () => {
    expect(parse(createTopicSchema, base).message).toBe('chapterId is required');
    expect(parse(createTopicSchema, { ...base, chapterId: VALID_ID }).data).toMatchObject(base);
  });
});

describe('updateSchema (PATCH)', () => {
  it('requires at least one field', () => {
    expect(parse(updateSchema, {}).message).toBe('At least one field is required');
  });

  it('rejects parent reference fields — parent refs are immutable', () => {
    expect(parse(updateSchema, { subjectId: VALID_ID }).message).toBe('Unexpected field: subjectId');
    expect(parse(updateSchema, { classId: VALID_ID }).message).toBe('Unexpected field: classId');
    expect(parse(updateSchema, { curriculumVersionId: VALID_ID }).message).toBe(
      'Unexpected field: curriculumVersionId'
    );
    expect(parse(updateSchema, { chapterId: VALID_ID }).message).toBe('Unexpected field: chapterId');
  });

  it('rejects a non-boolean isActive', () => {
    expect(parse(updateSchema, { isActive: 'yes' }).message).toBe('isActive must be a boolean');
    expect(parse(updateSchema, { isActive: 1 }).message).toBe('isActive must be a boolean');
  });

  it('trims name/nameBn and accepts order/isActive', () => {
    expect(parse(updateSchema, { name: '  Rename  ' }).data).toEqual({ name: 'Rename' });
    expect(parse(updateSchema, { order: 5 }).data).toEqual({ order: 5 });
    expect(parse(updateSchema, { isActive: false }).data).toEqual({ isActive: false });
    expect(parse(updateSchema, { name: 'x', isActive: true }).data).toEqual({
      name: 'x',
      isActive: true,
    });
  });

  it('rejects an empty or blank name and an invalid order', () => {
    expect(parse(updateSchema, { name: '  ' }).message).toBe('name must not be empty');
    expect(parse(updateSchema, { order: -1 }).message).toBe('order must be at least 0');
  });

  it('rejects unknown fields (strict)', () => {
    expect(parse(updateSchema, { createdAt: 'now' }).message).toBe('Unexpected field: createdAt');
  });
});

describe('list pagination query', () => {
  it('defaults to page=1, limit=20, includeInactive=false', () => {
    expect(parse(listQuerySchema, {}).data).toEqual({ page: 1, limit: 20, includeInactive: false });
  });

  it('coerces numeric query strings and passes includeInactive through', () => {
    expect(
      parse(listQuerySchema, { page: '3', limit: '50', includeInactive: 'true' }).data
    ).toEqual({ page: 3, limit: 50, includeInactive: true });
    expect(parse(listQuerySchema, { includeInactive: 'false' }).data).toEqual({
      page: 1,
      limit: 20,
      includeInactive: false,
    });
  });

  it('rejects out-of-range page/limit with contract messages', () => {
    expect(parse(listQuerySchema, { page: '0' }).message).toBe('page must be at least 1');
    expect(parse(listQuerySchema, { limit: '101' }).message).toBe('limit must be at most 100');
    expect(parse(listQuerySchema, { limit: '0' }).message).toBe('limit must be at least 1');
    expect(parse(listQuerySchema, { page: 'abc' }).message).toBe('page must be a number');
    expect(parse(listQuerySchema, { limit: '2.5' }).message).toBe('limit must be an integer');
  });

  it('rejects unknown query parameters (strict)', () => {
    expect(parse(listQuerySchema, { foo: '1' }).message).toBe('Unexpected field: foo');
  });

  it('rejects any includeInactive value other than "true"/"false"', () => {
    expect(parse(listQuerySchema, { includeInactive: 'banana' }).message).toBe(
      'includeInactive must be a boolean'
    );
    expect(parse(listQuerySchema, { includeInactive: '' }).message).toBe(
      'includeInactive must be a boolean'
    );
    expect(parse(listQuerySchema, { includeInactive: 'TRUE' }).message).toBe(
      'includeInactive must be a boolean'
    );
  });
});

describe('subjects list query', () => {
  const ids = { classId: VALID_ID, curriculumVersionId: 'b'.repeat(24) };

  it('requires both classId and curriculumVersionId', () => {
    expect(parse(subjectsListQuerySchema, { curriculumVersionId: ids.curriculumVersionId }).message).toBe(
      'classId is required'
    );
    expect(parse(subjectsListQuerySchema, { classId: ids.classId }).message).toBe(
      'curriculumVersionId is required'
    );
  });

  it('accepts valid ids with pagination and includeInactive', () => {
    expect(
      parse(subjectsListQuerySchema, { ...ids, page: '2', includeInactive: 'true' }).data
    ).toEqual({
      classId: ids.classId,
      curriculumVersionId: ids.curriculumVersionId,
      page: 2,
      limit: 20,
      includeInactive: true,
    });
  });

  it('rejects malformed ids and unknown parameters', () => {
    expect(parse(subjectsListQuerySchema, { ...ids, classId: 'nope' }).message).toBe(
      'classId must be a valid id'
    );
    expect(parse(subjectsListQuerySchema, { ...ids, extra: '1' }).message).toBe(
      'Unexpected field: extra'
    );
  });
});
