import type {
  ChapterRecord,
  ClassRecord,
  CurriculumVersionRecord,
  Paginated,
  SubjectRecord,
  TopicRecord,
} from '../types/profile'
import { apiRequest } from './apiClient'

export function listClasses(): Promise<Paginated<ClassRecord>> {
  return apiRequest<Paginated<ClassRecord>>('/curriculum/classes?limit=100')
}

export function listCurriculumVersions(
  classId: string,
): Promise<Paginated<CurriculumVersionRecord>> {
  return apiRequest<Paginated<CurriculumVersionRecord>>(
    `/curriculum/classes/${classId}/curriculum-versions?limit=100`,
  )
}

export function listSubjects(
  classId: string,
  curriculumVersionId: string,
): Promise<Paginated<SubjectRecord>> {
  return apiRequest<Paginated<SubjectRecord>>(
    `/curriculum/subjects?classId=${classId}&curriculumVersionId=${curriculumVersionId}&limit=100`,
  )
}

export function listChapters(subjectId: string): Promise<Paginated<ChapterRecord>> {
  return apiRequest<Paginated<ChapterRecord>>(
    `/curriculum/subjects/${subjectId}/chapters?limit=100`,
  )
}

export function listTopics(chapterId: string): Promise<Paginated<TopicRecord>> {
  return apiRequest<Paginated<TopicRecord>>(
    `/curriculum/chapters/${chapterId}/topics?limit=100`,
  )
}
