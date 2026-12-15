import { useAdminState } from '../../services/adminDemoService'
import { Field, inputCls, Select } from '../../components/admin/AdminUi'

export interface CascadeValue { classId: string; curriculumVersionId: string; subjectId: string; chapterId: string; topicId: string }
export const emptyCascade: CascadeValue = { classId: '', curriculumVersionId: '', subjectId: '', chapterId: '', topicId: '' }

export interface CascadeData {
  classes: { id: string; name: string; nameBn: string; isActive: boolean }[]
  curricula: { id: string; classId: string; name: string; year: number; language: string }[]
  subjects: { id: string; classId?: string; curriculumVersionId: string; name: string; nameBn: string }[]
  chapters: { id: string; subjectId: string; name: string; nameBn: string; chapterNumber: number }[]
  topics: { id: string; chapterId: string; name: string; nameBn: string }[]
}

export function firstCascadeFrom(s: CascadeData): CascadeValue {
  const classId = s.classes.find((c) => c.isActive)?.id ?? s.classes[0]?.id ?? ''
  const cur = s.curricula.find((c) => c.classId === classId)
  const sub = cur ? s.subjects.find((x) => x.curriculumVersionId === cur.id) : undefined
  const ch = sub ? s.chapters.find((c) => c.subjectId === sub.id) : undefined
  return { classId, curriculumVersionId: cur?.id ?? '', subjectId: sub?.id ?? '', chapterId: ch?.id ?? '', topicId: '' }
}

export function CascadeSelects({ value, onChange, includeTopic = true, data, curriculumOptional = false }: { value: CascadeValue; onChange: (v: CascadeValue) => void; includeTopic?: boolean; data?: CascadeData; curriculumOptional?: boolean }) {
  const demo = useAdminState()
  const s = data ?? demo
  const curricula = s.curricula.filter((c) => !value.classId || c.classId === value.classId)
  const subjects = s.subjects.filter((x) => (!value.classId || x.classId === value.classId) && (!value.curriculumVersionId || x.curriculumVersionId === value.curriculumVersionId))
  const chapters = s.chapters.filter((c) => !value.subjectId || c.subjectId === value.subjectId)
  const topics = s.topics.filter((t) => !value.chapterId || t.chapterId === value.chapterId)
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Field label="Class *"><Select label="Class" value={value.classId} onChange={(v) => { const cur = s.curricula.find((c) => c.classId === v); const sub = cur ? s.subjects.find((x) => x.curriculumVersionId === cur.id) : undefined; const ch = sub ? s.chapters.find((c) => c.subjectId === sub.id) : undefined; onChange({ classId: v, curriculumVersionId: cur?.id ?? '', subjectId: sub?.id ?? '', chapterId: ch?.id ?? '', topicId: '' }) }}>
        <option value="">Select class</option>{s.classes.filter((c) => c.isActive).map((c) => <option key={c.id} value={c.id}>{c.name} ({c.nameBn})</option>)}</Select></Field>
      <Field label={curriculumOptional ? 'Curriculum version (optional)' : 'Curriculum version *'}><Select label="Curriculum version" value={value.curriculumVersionId} onChange={(v) => { if (curriculumOptional && v === '') { onChange({ ...value, curriculumVersionId: '', topicId: '' }); return } const sub = s.subjects.find((x) => x.curriculumVersionId === v); const ch = sub ? s.chapters.find((c) => c.subjectId === sub.id) : undefined; onChange({ ...value, curriculumVersionId: v, subjectId: sub?.id ?? '', chapterId: ch?.id ?? '', topicId: '' }) }}>
        <option value="">{curriculumOptional ? 'No curriculum (auto from subject)' : 'Select curriculum'}</option>{curricula.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.year} · {c.language === 'bn' ? 'বাংলা' : 'English'}</option>)}</Select></Field>
      <Field label="Subject *"><Select label="Subject" value={value.subjectId} onChange={(v) => { const ch = s.chapters.find((c) => c.subjectId === v); const sub = s.subjects.find((x) => x.id === v); onChange({ ...value, subjectId: v, curriculumVersionId: curriculumOptional && !value.curriculumVersionId ? (sub?.curriculumVersionId ?? '') : value.curriculumVersionId, chapterId: ch?.id ?? '', topicId: '' }) }}>
        <option value="">Select subject</option>{subjects.map((x) => <option key={x.id} value={x.id}>{x.nameBn} ({x.name})</option>)}</Select></Field>
      <Field label="Chapter"><Select label="Chapter" value={value.chapterId} onChange={(v) => onChange({ ...value, chapterId: v, topicId: '' })}>
        <option value="">Select chapter</option>{chapters.map((c) => <option key={c.id} value={c.id}>{c.chapterNumber}. {c.nameBn}</option>)}</Select></Field>
      {includeTopic && <Field label="Topic"><Select label="Topic" value={value.topicId} onChange={(v) => onChange({ ...value, topicId: v })}>
        <option value="">Select topic (optional)</option>{topics.map((t) => <option key={t.id} value={t.id}>{t.nameBn}</option>)}</Select></Field>}
    </div>
  )
}
export function firstCascade(s: ReturnType<typeof useAdminState>): CascadeValue {
  const classId = s.classes.find((c) => c.isActive)?.id ?? s.classes[0]?.id ?? ''
  const cur = s.curricula.find((c) => c.classId === classId)
  const sub = cur ? s.subjects.find((x) => x.curriculumVersionId === cur.id) : undefined
  const ch = sub ? s.chapters.find((c) => c.subjectId === sub.id) : undefined
  return { classId, curriculumVersionId: cur?.id ?? '', subjectId: sub?.id ?? '', chapterId: ch?.id ?? '', topicId: '' }
}
export const textAreaCls = inputCls
