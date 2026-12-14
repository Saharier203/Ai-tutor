import type {
  ClassRecord,
  CurriculumVersionRecord,
  Paginated,
  SubjectRecord,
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
