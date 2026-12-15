import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Archive, Copy, Download, Eye, Pencil, Plus, ShieldCheck, Trash2, Upload } from 'lucide-react'
import { mutate, uid, useAdminState } from '../../services/adminDemoService'
import { adminQuestionsApi } from '../../services/adminApi'
import { ApiError } from '../../services/apiClient'
import { loadAcademic, loadQuestion, loadQuestions, useRealAdmin, type AcademicSlice } from './adminData'
import type { CreativePart, Difficulty, Question, QuestionStatus, QuestionType, RubricPoint } from '../../types/admin'
import { Badge, btnDanger, btnPrimary, btnSecondary, btnSmall, Card, Confirm, DemoNotice, EmptyRow, Field, inputCls, Modal, PageHeader, Pagination, SearchBox, Select, statusTone, usePaged } from '../../components/admin/AdminUi'
import { CascadeSelects, firstCascade, firstCascadeFrom, type CascadeValue } from './cascade'

const typeLabels: Record<QuestionType, string> = { mcq: 'MCQ', short: 'Short Answer', creative: 'Creative (সৃজনশীল)', written: 'Written' }
const statuses: QuestionStatus[] = ['draft', 'pending', 'approved', 'published', 'archived']

export function QuestionsListPage() {
  const { token, realAdmin } = useRealAdmin()
  const demo = useAdminState()
  const [apiSlice, setApiSlice] = useState<{ questions: Question[] } | null>(null)
  const [academic, setAcademic] = useState<AcademicSlice | null>(null)
  const [apiError, setApiError] = useState('')
  const load = useCallback(async () => {
    if (!realAdmin || !token) return
    try {
      const [qs, acad] = await Promise.all([loadQuestions(token), loadAcademic(token).catch(() => null)])
      setApiSlice(qs); if (acad) setAcademic(acad); setApiError('')
    } catch (e) { setApiError(e instanceof ApiError ? e.message : 'Failed to load questions.') }
  }, [token, realAdmin])
  useEffect(() => { void load() }, [load])
  const s = realAdmin && apiSlice ? { ...demo, questions: apiSlice.questions, classes: academic?.classes ?? demo.classes, curricula: academic?.curricula ?? demo.curricula, subjects: academic?.subjects ?? demo.subjects, chapters: academic?.chapters ?? demo.chapters, topics: academic?.topics ?? demo.topics } : demo
  const [q, setQ] = useState(''); const [typeF, setTypeF] = useState('all'); const [statusF, setStatusF] = useState('all'); const [diffF, setDiffF] = useState('all'); const [subjectF, setSubjectF] = useState(''); const [chapterF, setChapterF] = useState('')
  const [view, setView] = useState<Question | null>(null); const [confirmId, setConfirmId] = useState<string | null>(null); const [notice, setNotice] = useState('')
  const filtered = useMemo(() => s.questions.filter((x) => {
    const query = q.toLowerCase()
    return (!query || x.text.toLowerCase().includes(query)) && (typeF === 'all' || x.type === typeF) && (statusF === 'all' || x.status === statusF) && (diffF === 'all' || x.difficulty === diffF) && (!subjectF || x.subjectId === subjectF) && (!chapterF || x.chapterId === chapterF)
  }), [s, q, typeF, statusF, diffF, subjectF, chapterF])
  const paged = usePaged(filtered, 8)
  const name = (id?: string) => s.subjects.find((x) => x.id === id)?.nameBn ?? s.chapters.find((c) => c.id === id)?.nameBn ?? s.classes.find((c) => c.id === id)?.name ?? '—'
  async function setStatus(id: string, status: QuestionStatus) {
    if (realAdmin && token) {
      try { await adminQuestionsApi.setStatus(token, id, status); setNotice(`Question marked ${status}.`); void load() }
      catch (e) { setApiError(e instanceof ApiError ? e.message : 'Failed to update question status.') }
      return
    }
    mutate(`Question ${status} (demo)`, (d) => { const r = d.questions.find((x) => x.id === id); if (r) { r.status = status; r.updatedAt = new Date().toISOString() } }); setNotice(`Demo: question marked ${status}.`)
  }
  async function duplicate(id: string) {
    if (realAdmin && token) {
      try { await adminQuestionsApi.duplicate(token, id); setNotice('Question duplicated as Draft.'); void load() }
      catch (e) { setApiError(e instanceof ApiError ? e.message : 'Failed to duplicate question.') }
      return
    }
    mutate('Question duplicated (demo)', (d) => { const r = d.questions.find((x) => x.id === id); if (r) d.questions.unshift({ ...structuredClone(r), id: uid('q'), status: 'draft', text: `${r.text} (copy)`, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }) }); setNotice('Demo: question duplicated as Draft.')
  }
  async function remove(id: string) {
    if (realAdmin && token) {
      try { await adminQuestionsApi.archive(token, id); setNotice('Question archived.'); setConfirmId(null); void load() }
      catch (e) { setApiError(e instanceof ApiError ? e.message : 'Failed to archive question.') }
      return
    }
    mutate('Question archived/deleted (demo)', (d) => { d.questions = d.questions.filter((x) => x.id !== id) }); setNotice('Demo: question removed from demo list.'); setConfirmId(null)
  }
  return (
    <div className="space-y-4">
      <PageHeader title="Question Bank" description="Create, import, approve and publish questions. Only approved questions may enter a published exam."
        action={<span className="flex flex-wrap gap-2"><Link to="/admin/questions/import" className={btnSecondary}><Upload className="h-4 w-4" /> Bulk Import</Link><Link to="/admin/questions/new" className={btnPrimary}><Plus className="h-4 w-4" /> Add Question</Link></span>} />
      {!realAdmin ? <DemoNotice /> : <p role="status" className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">Live data from the server.</p>}
      {apiError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[13px] text-rose-800">{apiError}</div>}
      {notice && <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-[13px] text-emerald-800">{notice}</p>}
      <Card>
        <div className="mb-3 flex flex-wrap gap-2">
          <SearchBox value={q} onChange={setQ} placeholder="Search question text…" />
          <div className="w-36"><Select label="Type filter" value={typeF} onChange={setTypeF}><option value="all">All types</option>{Object.entries(typeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></div>
          <div className="w-36"><Select label="Status filter" value={statusF} onChange={setStatusF}><option value="all">All statuses</option>{statuses.map((x) => <option key={x} value={x}>{x}</option>)}</Select></div>
          <div className="w-32"><Select label="Difficulty filter" value={diffF} onChange={setDiffF}><option value="all">All difficulty</option><option>easy</option><option>medium</option><option>hard</option></Select></div>
          <div className="w-40"><Select label="Subject filter" value={subjectF} onChange={setSubjectF}><option value="">All subjects</option>{s.subjects.map((x) => <option key={x.id} value={x.id}>{x.nameBn}</option>)}</Select></div>
          <div className="w-40"><Select label="Chapter filter" value={chapterF} onChange={setChapterF}><option value="">All chapters</option>{s.chapters.map((c) => <option key={c.id} value={c.id}>{c.nameBn}</option>)}</Select></div>
        </div>
        <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-[13px]">
          <thead><tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">{['Question', 'Type', 'Class', 'Subject', 'Chapter', 'Difficulty', 'Marks', 'Status', 'Created', 'Actions'].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
          <tbody>
            {paged.slice.length === 0 && <EmptyRow colSpan={10} text="No questions match. Create one or import a file." />}
            {paged.slice.map((x) => (
              <tr key={x.id} className="border-b border-slate-100 align-top">
                <td className="max-w-[260px] py-2.5 pr-3"><p className="line-clamp-2 font-medium text-slate-900">{x.text}</p><p className="text-[11px] text-slate-400">{x.source === 'ai' ? 'AI-generated (demo)' : x.source}</p></td>
                <td className="py-2.5 pr-3">{typeLabels[x.type]}</td><td className="py-2.5 pr-3">{name(x.classId)}</td><td className="py-2.5 pr-3">{name(x.subjectId)}</td><td className="py-2.5 pr-3">{name(x.chapterId)}</td>
                <td className="py-2.5 pr-3"><Badge>{x.difficulty}</Badge></td><td className="py-2.5 pr-3">{x.totalMarks}</td>
                <td className="py-2.5 pr-3"><Badge tone={statusTone(x.status)}>{x.status}</Badge></td><td className="whitespace-nowrap py-2.5 pr-3 text-slate-500">{x.createdAt.slice(0, 10)}</td>
                <td className="py-2.5"><div className="flex flex-wrap gap-1">
                  <button type="button" onClick={() => setView(x)} className={btnSmall}><Eye className="h-3.5 w-3.5" /> View</button>
                  <Link to={`/admin/questions/${x.id}/edit`} className={btnSmall}><Pencil className="h-3.5 w-3.5" /> Edit</Link>
                  <button type="button" onClick={() => duplicate(x.id)} className={btnSmall}><Copy className="h-3.5 w-3.5" /> Duplicate</button>
                  {x.status === 'pending' && <button type="button" onClick={() => setStatus(x.id, 'approved')} className={btnSmall}><ShieldCheck className="h-3.5 w-3.5" /> Approve</button>}
                  {x.status === 'approved' && <button type="button" onClick={() => setStatus(x.id, 'published')} className={btnSmall}>Publish</button>}
                  <button type="button" onClick={() => setStatus(x.id, 'archived')} className={btnSmall}><Archive className="h-3.5 w-3.5" /> Archive</button>
                  <button type="button" onClick={() => setConfirmId(x.id)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-semibold text-rose-600 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" /> Delete</button>
                </div></td>
              </tr>
            ))}
          </tbody></table></div>
        <Pagination page={paged.page} totalPages={paged.totalPages} onPage={paged.setPage} />
      </Card>
      <Modal open={view !== null} title={realAdmin ? 'Question preview' : 'Question preview (demo)'} onClose={() => setView(null)} wide>
        {view && <div className="space-y-3 text-[13px] leading-6">
          <div className="flex flex-wrap gap-2"><Badge tone={statusTone(view.status)}>{view.status}</Badge><Badge>{typeLabels[view.type]}</Badge><Badge tone="slate">{view.difficulty} · {view.totalMarks} marks</Badge></div>
          {view.passage && <p className="rounded-lg bg-slate-50 p-3">{view.passage}</p>}
          <p className="font-semibold text-slate-900">{view.text}</p>
          {view.type === 'mcq' && <ol className="list-[upper-alpha] space-y-1 pl-6">{(view.options ?? []).map((o, i) => <li key={i} className={view.correctOptions?.includes(i) ? 'font-bold text-emerald-700' : ''}>{o} {view.correctOptions?.includes(i) ? '✓ (correct)' : ''}</li>)}</ol>}
          {view.creativeParts?.map((p) => <div key={p.key} className="rounded-lg border border-slate-100 p-3"><p><strong>{p.key}.</strong> {p.text} <span className="text-slate-400">({p.marks} marks)</span></p><p className="text-slate-500">Model: {p.modelAnswer}</p></div>)}
          {view.modelAnswer && <div><p className="font-semibold">Model answer</p><p className="whitespace-pre-wrap text-slate-600">{view.modelAnswer}</p></div>}
          {view.rubric && view.rubric.length > 0 && <div><p className="font-semibold">Rubric</p><ul className="list-disc pl-5">{view.rubric.map((r) => <li key={r.id}>{r.text} — {r.marks} mark(s){r.alternative ? ` · alt: ${r.alternative}` : ''}</li>)}</ul></div>}
          {view.explanation && <p className="text-slate-600"><strong>Explanation:</strong> {view.explanation}</p>}
        </div>}
      </Modal>
      <Confirm open={confirmId !== null} message={realAdmin ? 'Archive this question? The backend has no hard delete for questions — it will be archived.' : 'Delete this question from the demo list? In production, referenced questions are archived rather than deleted.'} onCancel={() => setConfirmId(null)} onConfirm={() => { if (confirmId) void remove(confirmId) }} confirmLabel={realAdmin ? 'Delete' : 'Delete (demo)'} />
    </div>
  )
}

export function QuestionFormPage() {
  const { id } = useParams(); const navigate = useNavigate(); const s = useAdminState()
  const { token, realAdmin } = useRealAdmin()
  const [academic, setAcademic] = useState<AcademicSlice | null>(null)
  const [apiError, setApiError] = useState('')
  const cascadeInitRef = useRef(false)
  const questionLoadedRef = useRef(false)
  const existing = id ? s.questions.find((x) => x.id === id) : undefined
  const [cascade, setCascade] = useState<CascadeValue>(() => existing ? { classId: existing.classId, curriculumVersionId: existing.curriculumVersionId, subjectId: existing.subjectId, chapterId: existing.chapterId, topicId: existing.topicId ?? '' } : firstCascade(s))
  const [type, setType] = useState<QuestionType>(existing?.type ?? 'mcq')
  const [status, setStatus] = useState<QuestionStatus>(existing?.status ?? 'draft')
  const [difficulty, setDifficulty] = useState<Difficulty>(existing?.difficulty ?? 'easy')
  const [language, setLanguage] = useState<'bn' | 'en'>(existing?.language ?? 'bn')
  const [text, setText] = useState(existing?.text ?? '')
  const [passage, setPassage] = useState(existing?.passage ?? '')
  const [marks, setMarks] = useState(String(existing?.totalMarks ?? 1))
  const [explanation, setExplanation] = useState(existing?.explanation ?? '')
  const [options, setOptions] = useState<string[]>(existing?.options ?? ['', '', '', ''])
  const [correct, setCorrect] = useState<number[]>(existing?.correctOptions ?? [0])
  const [multiple, setMultiple] = useState(existing?.multipleSelect ?? false)
  const [modelAnswer, setModelAnswer] = useState(existing?.modelAnswer ?? '')
  const [commonMistakes, setCommonMistakes] = useState(existing?.commonMistakes ?? '')
  const [instructions, setInstructions] = useState(existing?.evaluationInstructions ?? '')
  const [rubric, setRubric] = useState<RubricPoint[]>(existing?.rubric ?? [])
  const [parts, setParts] = useState<CreativePart[]>(existing?.creativeParts ?? [{ key: 'ক', text: '', marks: 1, modelAnswer: '' }, { key: 'খ', text: '', marks: 2, modelAnswer: '' }, { key: 'গ', text: '', marks: 3, modelAnswer: '' }, { key: 'ঘ', text: '', marks: 4, modelAnswer: '' }])
  const [errors, setErrors] = useState<string[]>([])

  useEffect(() => {
    if (!realAdmin || !token) return
    let cancelled = false
    loadAcademic(token).then((a) => { if (!cancelled) { setAcademic(a); setApiError('') } }).catch((e) => { if (!cancelled) setApiError(e instanceof ApiError ? e.message : 'Failed to load academic data.') })
    return () => { cancelled = true }
  }, [realAdmin, token])

  useEffect(() => {
    if (!realAdmin || !academic || cascadeInitRef.current) return
    cascadeInitRef.current = true
    if (id || questionLoadedRef.current) return
    setCascade((prev) => (prev.classId && academic.classes.some((c) => c.id === prev.classId) && (!prev.subjectId || academic.subjects.some((x) => x.id === prev.subjectId)) ? prev : firstCascadeFrom(academic)))
  }, [realAdmin, academic, id])

  useEffect(() => {
    if (!realAdmin || !token || !id || questionLoadedRef.current) return
    let cancelled = false
    loadQuestion(token, id).then((q) => {
      if (cancelled || questionLoadedRef.current) return
      questionLoadedRef.current = true
      setCascade({ classId: q.classId, curriculumVersionId: q.curriculumVersionId, subjectId: q.subjectId, chapterId: q.chapterId ?? '', topicId: q.topicId ?? '' })
      setType(q.type); setStatus(q.status); setDifficulty(q.difficulty); setLanguage(q.language)
      setText(q.text); setPassage(q.passage ?? ''); setMarks(String(q.totalMarks)); setExplanation(q.explanation ?? '')
      setOptions(q.options ?? ['', '', '', '']); setCorrect(q.correctOptions ?? [0]); setMultiple(q.multipleSelect ?? false)
      setModelAnswer(q.modelAnswer ?? ''); setCommonMistakes(q.commonMistakes ?? ''); setInstructions(q.evaluationInstructions ?? '')
      setRubric(q.rubric ?? []); if (q.creativeParts?.length) setParts(q.creativeParts)
      setApiError('')
    }).catch((e) => { if (!cancelled) setApiError(e instanceof ApiError ? e.message : 'Failed to load question.') })
    return () => { cancelled = true }
  }, [realAdmin, token, id])

  function toggleCorrect(i: number) {
    if (multiple) setCorrect((c) => c.includes(i) ? c.filter((x) => x !== i) : [...c, i])
    else setCorrect([i])
  }
  function rubricTotal() { return rubric.reduce((a, r) => a + Number(r.marks || 0), 0) }

  async function save(e: FormEvent) {
    e.preventDefault()
    const errs: string[] = []
    if (!cascade.classId || !cascade.subjectId) errs.push('Class, curriculum and subject are required (use the dependent dropdowns).')
    if (!text.trim()) errs.push('Question text is required.')
    const total = Number(marks || 0)
    if (!(total > 0)) errs.push('Total marks must be greater than 0.')
    if (type === 'mcq') {
      if (options.filter((o) => o.trim()).length < 2) errs.push('MCQ needs at least 2 non-empty options.')
      if (correct.length === 0) errs.push('Select at least one correct option.')
    }
    if ((type === 'written' || type === 'short') && !modelAnswer.trim()) errs.push('Model answer is required for written/short questions before AI grading can be enabled.')
    if (type === 'written') {
      if (rubric.length === 0) errs.push('Written questions need a marking rubric before AI grading is enabled.')
      else if (rubricTotal() !== total) errs.push(`Rubric marks (${rubricTotal()}) must equal total marks (${total}).`)
    }
    if (type === 'creative') {
      if (parts.some((p) => !p.text.trim())) errs.push('All creative subquestions (ক, খ, গ, ঘ) need text.')
      const pt = parts.reduce((a, p) => a + Number(p.marks || 0), 0)
      if (pt !== total) errs.push(`Creative subquestion marks (${pt}) must equal total marks (${total}).`)
    }
    setErrors(errs); if (errs.length) return
    if (realAdmin && token) {
      const rubricBody = type === 'written' ? rubric.map((r) => ({ text: r.text, marks: r.marks, alternative: r.alternative || undefined })) : undefined
      try {
        if (id) {
          await adminQuestionsApi.update(token, id, {
            status, text: text.trim(), difficulty, totalMarks: total, language, explanation: explanation || undefined,
            ...(type === 'mcq' ? { options: options.filter((o) => o.trim()), correctOptions: correct, multipleSelect: multiple } : {}),
            ...(type === 'creative' ? { passage: passage || undefined, creativeParts: parts } : {}),
            ...(type === 'written' || type === 'short' ? { modelAnswer, commonMistakes: commonMistakes || undefined, evaluationInstructions: instructions || undefined } : {}),
          })
          if (type === 'written') await adminQuestionsApi.updateRubric(token, id, { modelAnswer, rubric: rubricBody, commonMistakes: commonMistakes || undefined, evaluationInstructions: instructions || undefined })
        } else {
          await adminQuestionsApi.create(token, {
            type, status, classId: cascade.classId, curriculumVersionId: cascade.curriculumVersionId, subjectId: cascade.subjectId,
            chapterId: cascade.chapterId || undefined, topicId: cascade.topicId || undefined,
            text: text.trim(), difficulty, totalMarks: total, language, explanation: explanation || undefined,
            options: type === 'mcq' ? options.filter((o) => o.trim()) : undefined,
            correctOptions: type === 'mcq' ? correct : undefined,
            multipleSelect: type === 'mcq' ? multiple : undefined,
            passage: type === 'creative' ? passage || undefined : undefined,
            creativeParts: type === 'creative' ? parts : undefined,
            modelAnswer: type === 'written' || type === 'short' ? modelAnswer : undefined,
            rubric: rubricBody,
            commonMistakes: commonMistakes || undefined, evaluationInstructions: instructions || undefined,
          })
        }
        navigate('/admin/questions')
      } catch (err) { setErrors([err instanceof ApiError ? err.message : 'Failed to save question.']) }
      return
    }
    const payload: Question = {
      id: existing?.id ?? uid('q'), type, status, source: existing?.source ?? 'manual',
      classId: cascade.classId, curriculumVersionId: cascade.curriculumVersionId, subjectId: cascade.subjectId, chapterId: cascade.chapterId, topicId: cascade.topicId || undefined,
      text: text.trim(), difficulty, totalMarks: total, language, explanation: explanation || undefined,
      ...(type === 'mcq' ? { options, correctOptions: correct, multipleSelect: multiple } : {}),
      ...(type === 'written' || type === 'short' ? { modelAnswer, rubric: type === 'written' ? rubric : existing?.rubric, commonMistakes: commonMistakes || undefined, evaluationInstructions: instructions || undefined } : {}),
      ...(type === 'creative' ? { passage: passage || undefined, creativeParts: parts } : {}),
      createdAt: existing?.createdAt ?? new Date().toISOString(), updatedAt: new Date().toISOString(),
    }
    mutate(existing ? 'Question updated (demo)' : 'Question created (demo)', (d) => {
      const i = d.questions.findIndex((x) => x.id === payload.id)
      if (i >= 0) d.questions[i] = payload; else d.questions.unshift(payload)
    })
    navigate('/admin/questions')
  }

  return (
    <form onSubmit={(e) => void save(e)} noValidate className="space-y-4">
      <PageHeader title={id ? (realAdmin ? 'Edit Question' : 'Edit Question (demo)') : (realAdmin ? 'Create Question' : 'Create Question (demo)')} description="Fields change by question type. Written questions cannot be AI-graded until model answer + rubric are complete." action={<Link to="/admin/questions" className={btnSecondary}>← Back to Question Bank</Link>} />
      {!realAdmin ? <DemoNotice /> : <p role="status" className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">Live data from the server.</p>}
      {apiError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[13px] text-rose-800">{apiError}</div>}
      {errors.length > 0 && <div role="alert" className="space-y-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[13px] text-rose-800">{errors.map((e) => <p key={e}>• {e}</p>)}</div>}
      <Card title="Academic placement & type">
        <CascadeSelects value={cascade} onChange={setCascade} data={realAdmin && academic ? academic : undefined} />
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Question type *"><Select label="Question type" value={type} onChange={(v) => setType(v as QuestionType)}>{Object.entries(typeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
          <Field label="Difficulty"><Select label="Difficulty" value={difficulty} onChange={(v) => setDifficulty(v as Difficulty)}><option>easy</option><option>medium</option><option>hard</option></Select></Field>
          <Field label="Total marks *"><input type="number" min="1" className={inputCls} value={marks} onChange={(e) => setMarks(e.target.value)} /></Field>
          <Field label="Language"><Select label="Language" value={language} onChange={(v) => setLanguage(v as 'bn' | 'en')}><option value="bn">বাংলা</option><option value="en">English</option></Select></Field>
          <Field label="Status"><Select label="Status" value={status} onChange={(v) => setStatus(v as QuestionStatus)}>{statuses.map((x) => <option key={x}>{x}</option>)}</Select></Field>
        </div>
      </Card>
      <Card title="Question content">
        <div className="space-y-3">
          {type === 'creative' && <Field label="Passage / stimulus (উদ্দীপক)"><textarea rows={3} className={inputCls} value={passage} onChange={(e) => setPassage(e.target.value)} /></Field>}
          <Field label={type === 'creative' ? 'Main question / instruction' : 'Question text *'}><textarea rows={3} className={inputCls} value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste the question…" /></Field>
          {type === 'mcq' && (
            <div>
              <div className="mb-2 flex items-center justify-between"><p className="text-[12px] font-semibold text-slate-600">Options & correct answer *</p>
                <label className="flex items-center gap-1.5 text-[12px]"><input type="checkbox" checked={multiple} onChange={(e) => { setMultiple(e.target.checked); if (!e.target.checked) setCorrect((c) => [c[0] ?? 0]) }} /> Multiple-select</label></div>
              <div className="space-y-2">{options.map((o, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input type={multiple ? 'checkbox' : 'radio'} name="correct" aria-label={`Correct option ${i + 1}`} checked={correct.includes(i)} onChange={() => toggleCorrect(i)} />
                  <span className="w-5 text-[12px] font-bold text-slate-500">{String.fromCharCode(65 + i)}.</span>
                  <input className={inputCls} value={o} onChange={(e) => setOptions(options.map((x, j) => j === i ? e.target.value : x))} placeholder={`Option ${i + 1}`} />
                  {options.length > 2 && <button type="button" aria-label="Remove option" onClick={() => { setOptions(options.filter((_, j) => j !== i)); setCorrect(correct.filter((c) => c !== i).map((c) => c > i ? c - 1 : c)) }} className="text-rose-600">×</button>}
                </div>
              ))}</div>
              <button type="button" onClick={() => setOptions([...options, ''])} className={`${btnSmall} mt-2`}>+ Add option</button>
            </div>
          )}
          {(type === 'written' || type === 'short') && (
            <div className="space-y-3">
              <Field label="Model answer *"><textarea rows={4} className={inputCls} value={modelAnswer} onChange={(e) => setModelAnswer(e.target.value)} /></Field>
              <Field label="Common mistakes"><textarea rows={2} className={inputCls} value={commonMistakes} onChange={(e) => setCommonMistakes(e.target.value)} /></Field>
              <Field label="Evaluation instructions"><textarea rows={2} className={inputCls} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="How AI/human graders should award marks…" /></Field>
            </div>
          )}
          {type === 'written' && (
            <div className="rounded-xl border border-slate-200 p-3">
              <p className="mb-2 text-[13px] font-bold">Marking rubric points <span className="font-medium text-slate-400">(total must equal {marks || 0}; now {rubricTotal()})</span></p>
              <RubricEditor rubric={rubric} onChange={setRubric} />
            </div>
          )}
          {type === 'creative' && (
            <div className="space-y-2">{parts.map((p, i) => (
              <div key={p.key} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-[36px_1fr_90px_1fr]">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 font-bold text-sky-700">{p.key}</span>
                <Field label="Subquestion *"><input className={inputCls} value={p.text} onChange={(e) => setParts(parts.map((x, j) => j === i ? { ...x, text: e.target.value } : x))} /></Field>
                <Field label="Marks"><input type="number" min="0" className={inputCls} value={p.marks} onChange={(e) => setParts(parts.map((x, j) => j === i ? { ...x, marks: Number(e.target.value) } : x))} /></Field>
                <Field label="Model answer"><input className={inputCls} value={p.modelAnswer} onChange={(e) => setParts(parts.map((x, j) => j === i ? { ...x, modelAnswer: e.target.value } : x))} /></Field>
              </div>
            ))}</div>
          )}
          <Field label="Explanation (optional)"><textarea rows={2} className={inputCls} value={explanation} onChange={(e) => setExplanation(e.target.value)} /></Field>
        </div>
      </Card>
      <div className="flex flex-wrap justify-end gap-2">
        <Link to="/admin/questions" className={btnSecondary}>বাতিল</Link>
        <button type="submit" className={btnPrimary}>{realAdmin ? 'Save question' : 'Save question (demo)'}</button>
      </div>
    </form>
  )
}

export function RubricEditor({ rubric, onChange }: { rubric: RubricPoint[]; onChange: (r: RubricPoint[]) => void }) {
  return (
    <div className="space-y-2">
      {rubric.map((r, i) => (
        <div key={r.id} className="grid gap-2 sm:grid-cols-[1fr_90px_1fr_auto]">
          <input aria-label="Rubric point" className={inputCls} value={r.text} onChange={(e) => onChange(rubric.map((x, j) => j === i ? { ...x, text: e.target.value } : x))} placeholder="Expected answer point…" />
          <input aria-label="Marks for point" type="number" min="0" className={inputCls} value={r.marks} onChange={(e) => onChange(rubric.map((x, j) => j === i ? { ...x, marks: Number(e.target.value) } : x))} />
          <input aria-label="Acceptable alternative" className={inputCls} value={r.alternative ?? ''} onChange={(e) => onChange(rubric.map((x, j) => j === i ? { ...x, alternative: e.target.value } : x))} placeholder="Acceptable alternative (optional)" />
          <button type="button" aria-label="Remove rubric point" onClick={() => onChange(rubric.filter((_, j) => j !== i))} className="px-2 text-rose-600">×</button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...rubric, { id: uid('rp'), text: '', marks: 1 }])} className={btnSmall}>+ Add rubric point</button>
      {rubric.length > 0 && <p className="text-[12px] text-slate-500">Rubric total: <strong>{rubric.reduce((a, r) => a + Number(r.marks || 0), 0)}</strong> mark(s)</p>}
    </div>
  )
}

interface ImportRow { row: number; text: string; type: string; marks: string; errors: string[]; valid: boolean; removed?: boolean; options?: string; correctOptions?: string }
export function QuestionImportPage() {
  const s = useAdminState(); const navigate = useNavigate()
  const { token, realAdmin } = useRealAdmin()
  const [academic, setAcademic] = useState<AcademicSlice | null>(null)
  const [apiError, setApiError] = useState('')
  const cascadeInitRef = useRef(false)
  const [rows, setRows] = useState<ImportRow[]>([]); const [cascade, setCascade] = useState<CascadeValue>(() => firstCascade(s)); const [fileName, setFileName] = useState(''); const [done, setDone] = useState('')
  useEffect(() => {
    if (!realAdmin || !token) return
    let cancelled = false
    loadAcademic(token).then((a) => { if (!cancelled) { setAcademic(a); setApiError('') } }).catch((e) => { if (!cancelled) setApiError(e instanceof ApiError ? e.message : 'Failed to load academic data.') })
    return () => { cancelled = true }
  }, [realAdmin, token])
  useEffect(() => {
    if (!realAdmin || !academic || cascadeInitRef.current) return
    cascadeInitRef.current = true
    setCascade((prev) => (prev.classId && academic.classes.some((c) => c.id === prev.classId) && (!prev.subjectId || academic.subjects.some((x) => x.id === prev.subjectId)) ? prev : firstCascadeFrom(academic)))
  }, [realAdmin, academic])
  function downloadTemplate() {
    const csv = 'type,text,totalMarks,difficulty,language,options,correctOptions,explanation\nmcq,"Demo: 2+2=?",1,easy,bn,"3|4|5|6",1,"4 is correct"\nwritten,"Demo: প্রমাণ করো…",5,medium,bn,,,,'
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = 'prostuti-question-template.csv'; a.click(); URL.revokeObjectURL(url)
  }
  function parseCsv(text: string): ImportRow[] {
    const lines = text.split(/\r?\n/).filter((l) => l.trim()); if (lines.length < 2) return []
    const split = (line: string) => { const out: string[] = []; let cur = ''; let quoted = false; for (let i = 0; i < line.length; i++) { const ch = line[i]; if (ch === '"') quoted = !quoted; else if (ch === ',' && !quoted) { out.push(cur); cur = '' } else cur += ch } out.push(cur); return out.map((x) => x.trim().replace(/^"|"$/g, '')) }
    const head = split(lines[0]).map((h) => h.toLowerCase())
    return lines.slice(1).map((line, idx) => {
      const cells = split(line); const get = (k: string) => cells[head.indexOf(k)] ?? ''
      const errors: string[] = []; const type = get('type') || 'mcq'; const text = get('text'); const marks = get('totalmarks') || get('totalMarks') || '1'
      if (!['mcq', 'short', 'creative', 'written'].includes(type)) errors.push(`Unknown type "${type}"`)
      if (!text) errors.push('Missing question text')
      if (!(Number(marks) > 0)) errors.push('Marks must be > 0')
      if (type === 'mcq' && get('options').split('|').filter(Boolean).length < 2) errors.push('MCQ needs ≥2 options separated by |')
      return { row: idx + 2, text, type, marks, errors, valid: errors.length === 0, options: get('options') || undefined, correctOptions: get('correctoptions') || undefined }
    })
  }
  async function handleFile(file: File) {
    setFileName(file.name); setDone('')
    if (file.name.toLowerCase().endsWith('.xlsx')) { setRows([{ row: 0, text: '', type: '', marks: '', errors: ['Demo frontend cannot parse .xlsx — use CSV/JSON here; XLSX parsing is implemented server-side in Stage C. Nothing was imported.'], valid: false }]); return }
    const text = await file.text(); setRows(parseCsv(text))
  }
  async function confirmImport() {
    const valid = rows.filter((r) => r.valid && !r.removed)
    if (!valid.length) return
    if (realAdmin && token) {
      const importRows = valid.map((r) => ({ type: r.type, text: r.text, totalMarks: Number(r.marks || 1), difficulty: 'easy', language: 'bn', options: r.options || undefined, correctOptions: r.correctOptions ? Number(r.correctOptions) : undefined }))
      try {
        const res = (await adminQuestionsApi.bulkImport(token, { classId: cascade.classId, curriculumVersionId: cascade.curriculumVersionId, subjectId: cascade.subjectId, chapterId: cascade.chapterId || undefined, topicId: cascade.topicId || undefined, rows: importRows })) as { imported?: number; rejected?: number }
        setApiError('')
        setDone(`Import complete: ${res.imported ?? valid.length} question(s) imported as Draft. ${res.rejected ?? 0} row(s) were rejected by the server.`)
      } catch (e) { setApiError(e instanceof ApiError ? e.message : 'Bulk import failed.') }
      return
    }
    mutate(`Bulk import ${valid.length} question(s) (demo)`, (d) => {
      valid.forEach((r) => d.questions.unshift({
        id: uid('q'), type: (['mcq', 'short', 'creative', 'written'].includes(r.type) ? r.type : 'mcq') as QuestionType, status: 'draft', source: 'import',
        classId: cascade.classId, curriculumVersionId: cascade.curriculumVersionId, subjectId: cascade.subjectId, chapterId: cascade.chapterId, topicId: cascade.topicId || undefined,
        text: r.text, difficulty: 'easy', totalMarks: Number(r.marks || 1), language: 'bn', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      }))
    })
    setDone(`Demo import complete: ${valid.length} question(s) added as Draft. ${rows.filter((r) => !r.valid).length} invalid row(s) were NOT imported.`)
  }
  return (
    <div className="space-y-4">
      <PageHeader title="Bulk Question Import" description="PDF/Word files are source material for AI extraction (separate flow), not structured question files." action={<Link to="/admin/questions" className={btnSecondary}>← Question Bank</Link>} />
      {!realAdmin ? <DemoNotice>CSV/JSON are parsed and validated in the browser for this demo preview. XLSX is validated server-side in Stage C. Malformed rows are never silently imported.</DemoNotice> : <p role="status" className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">Live data from the server. CSV is parsed and validated in the browser, then imported via the API.</p>}
      {apiError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[13px] text-rose-800">{apiError}</div>}
      <Card title="1 · Download template & choose placement">
        <CascadeSelects value={cascade} onChange={setCascade} data={realAdmin && academic ? academic : undefined} />
        <button type="button" onClick={downloadTemplate} className={`${btnSecondary} mt-3`}><Download className="h-4 w-4" /> Download sample CSV template</button>
      </Card>
      <Card title="2 · Upload file">
        <input type="file" accept=".csv,.json,.xlsx,text/csv,application/json" aria-label="Upload question file" className="block w-full text-[13px]" onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleFile(f) }} />
        {fileName && <p className="mt-2 text-[12px] text-slate-500">Selected: {fileName} · Max size enforced server-side in Stage C.</p>}
        <button type="button" className={`${btnSmall} mt-2`} onClick={() => setRows(parseCsv('type,text,totalMarks,difficulty,language,options,correctOptions\nmcq,"Demo: ২+২=?",1,easy,bn,"৩|৪|৫|৬",1\nbadtype,"Demo invalid row",0,easy,bn,,'))}>Load sample preview (1 valid, 1 invalid)</button>
      </Card>
      {rows.length > 0 && (
        <Card title="3 · Preview & row validation" action={<Badge tone={rows.some((r) => r.valid) ? 'green' : 'red'}>{rows.filter((r) => r.valid && !r.removed).length} valid</Badge>}>
          <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-[13px]">
            <thead><tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400"><th className="py-2 pr-3">Row</th><th className="py-2 pr-3">Question</th><th className="py-2 pr-3">Type / Marks</th><th className="py-2 pr-3">Validation</th><th className="py-2">Action</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.row} className="border-b border-slate-100"><td className="py-2 pr-3">{r.row || '—'}</td>
                <td className="py-2 pr-3">{r.removed ? <s>{r.text}</s> : r.text || '—'}</td><td className="py-2 pr-3">{r.type} · {r.marks}</td>
                <td className="py-2 pr-3">{r.errors.length ? <span className="text-rose-600">{r.errors.join('; ')}</span> : <span className="text-emerald-600">OK</span>}</td>
                <td className="py-2">{!r.removed && <button type="button" onClick={() => setRows(rows.map((x) => x.row === r.row ? { ...x, removed: true } : x))} className={btnDanger}>Remove row</button>}</td></tr>
            ))}</tbody></table></div>
          <div className="mt-3 flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => void confirmImport()} disabled={!rows.some((r) => r.valid && !r.removed)} className={btnPrimary}>{realAdmin ? 'Confirm import' : 'Confirm import (demo)'}</button>
          </div>
        </Card>
      )}
      {done && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-900">{done} <button type="button" className="font-bold underline" onClick={() => navigate('/admin/questions')}>View Question Bank</button></div>}
    </div>
  )
}

export function RubricsPage() {
  const { token, realAdmin } = useRealAdmin()
  const demo = useAdminState()
  const [apiSlice, setApiSlice] = useState<{ questions: Question[] } | null>(null)
  const [apiError, setApiError] = useState('')
  const load = useCallback(async () => {
    if (!realAdmin || !token) return
    try { setApiSlice(await loadQuestions(token)); setApiError('') }
    catch (e) { setApiError(e instanceof ApiError ? e.message : 'Failed to load questions.') }
  }, [token, realAdmin])
  useEffect(() => { void load() }, [load])
  const s = realAdmin && apiSlice ? { ...demo, ...apiSlice } : demo
  const [notice, setNotice] = useState('')
  const written = s.questions.filter((q) => q.type === 'written' || q.type === 'short')
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState<RubricPoint[]>([]); const [draftAnswer, setDraftAnswer] = useState(''); const [draftInstructions, setDraftInstructions] = useState('')
  function startEdit(q: Question) { setEditing(q.id); setDraft(q.rubric ? structuredClone(q.rubric) : []); setDraftAnswer(q.modelAnswer ?? ''); setDraftInstructions(q.evaluationInstructions ?? '') }
  async function save(q: Question) {
    const total = draft.reduce((a, r) => a + Number(r.marks || 0), 0)
    if (q.type === 'written' && total !== q.totalMarks) { setNotice(`Rubric total (${total}) must equal maximum marks (${q.totalMarks}). Fix before saving.`); return }
    if (realAdmin && token) {
      try {
        await adminQuestionsApi.updateRubric(token, q.id, { modelAnswer: draftAnswer, rubric: draft.map((r) => ({ text: r.text, marks: r.marks, alternative: r.alternative || undefined })), evaluationInstructions: draftInstructions || undefined })
        setNotice('Rubric saved. In production a version snapshot is kept per exam attempt.'); setEditing(null); void load()
      } catch (e) { setApiError(e instanceof ApiError ? e.message : 'Failed to save rubric.') }
      return
    }
    mutate('Rubric updated (demo)', (d) => { const r = d.questions.find((x) => x.id === q.id); if (r) { r.rubric = draft; r.modelAnswer = draftAnswer; r.evaluationInstructions = draftInstructions; r.updatedAt = new Date().toISOString() } })
    setNotice('Demo: rubric saved. In production a version snapshot is kept per exam attempt.'); setEditing(null)
  }
  return (
    <div className="space-y-4">
      <PageHeader title="Model Answers & Marking Rubrics" description="Written questions need a model answer + rubric before AI grading is enabled. Editing a rubric never overwrites the original AI grading record." />
      {!realAdmin ? <DemoNotice /> : <p role="status" className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">Live data from the server.</p>}
      {apiError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[13px] text-rose-800">{apiError}</div>}
      {notice && <p role="status" className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">{notice}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        {written.map((q) => (
          <Card key={q.id} title={`${q.type === 'written' ? 'Written' : 'Short'} · ${q.totalMarks} marks`} action={<Badge tone={q.modelAnswer && ((q.rubric?.reduce((a, r) => a + r.marks, 0) ?? 0) === q.totalMarks || q.type === 'short') ? 'green' : 'amber'}>{q.modelAnswer ? 'Rubric ready (demo check)' : 'Missing model answer'}</Badge>}>
            <p className="line-clamp-2 text-[13px] font-semibold">{q.text}</p>
            {editing === q.id ? (
              <div className="mt-3 space-y-3">
                <Field label="Model answer"><textarea rows={3} className={inputCls} value={draftAnswer} onChange={(e) => setDraftAnswer(e.target.value)} /></Field>
                <Field label="Evaluation instructions"><textarea rows={2} className={inputCls} value={draftInstructions} onChange={(e) => setDraftInstructions(e.target.value)} /></Field>
                <Field label={`Rubric points (must total ${q.totalMarks})`}><RubricEditor rubric={draft} onChange={setDraft} /></Field>
                <div className="flex gap-2"><button type="button" onClick={() => void save(q)} className={btnPrimary}>{realAdmin ? 'Save rubric' : 'Save rubric (demo)'}</button><button type="button" onClick={() => setEditing(null)} className={btnSecondary}>Cancel</button></div>
              </div>
            ) : (
              <div className="mt-2 space-y-2 text-[13px] text-slate-600">
                <p><strong className="text-slate-900">Model answer:</strong> {q.modelAnswer || '— not set —'}</p>
                {q.rubric && q.rubric.length > 0 ? <ul className="list-disc pl-5">{q.rubric.map((r) => <li key={r.id}>{r.text} — {r.marks} mark(s){r.alternative ? ` · alt: ${r.alternative}` : ''}</li>)}</ul> : <p className="text-amber-700">No rubric points yet — AI grading stays disabled.</p>}
                <div className="rounded-lg bg-slate-50 p-3"><p className="font-bold text-slate-800">AI evaluation preview (demo)</p><p>The grader will receive: question · max {q.totalMarks} · model answer · rubric above · instructions{ q.evaluationInstructions ? ` (${q.evaluationInstructions})` : ''}.</p></div>
                <button type="button" onClick={() => startEdit(q)} className={btnSecondary}>Edit rubric</button>
                <Link to={`/admin/questions/${q.id}/edit`} className={`${btnSmall} ml-1`}>Open in Question Bank editor</Link>
              </div>
            )}
          </Card>
        ))}
        {written.length === 0 && <Card><p className="text-[13px] text-slate-400">No written/short questions yet. Create one in the Question Bank.</p></Card>}
      </div>
    </div>
  )
}
