import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Eye, Pencil, Plus } from 'lucide-react'
import { mutate, uid, useAdminState } from '../../services/adminDemoService'
import type { AdminState, Difficulty, Exam, ExamStatus, QuestionType } from '../../types/admin'
import { Badge, btnPrimary, btnSecondary, btnSmall, Card, DemoNotice, EmptyRow, Field, inputCls, PageHeader, Pagination, SearchBox, Select, statusTone, usePaged } from '../../components/admin/AdminUi'
import { CascadeSelects, firstCascade, firstCascadeFrom, type CascadeValue } from './cascade'
import { loadAcademic, loadExams, loadQuestions, mapExam, useRealAdmin, type AcademicSlice } from './adminData'
import { adminExamsApi } from '../../services/adminApi'
import { ApiError } from '../../services/apiClient'

const errMsg = (err: unknown) => (err instanceof ApiError ? err.message : err instanceof Error ? err.message : 'Request failed')
function LiveNote() { return <p role="note" className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">Live data — showing records from the backend API.</p> }
function ApiErrorBanner({ message }: { message: string }) { return message ? <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[13px] text-rose-800">{message}</p> : null }

const examStatuses: ExamStatus[] = ['draft', 'published', 'scheduled', 'closed', 'archived']

export function ExamsListPage() {
  const demo = useAdminState(); const { token, realAdmin } = useRealAdmin()
  const [apiSlice, setApiSlice] = useState<Pick<AdminState, 'exams'> | null>(null); const [apiError, setApiError] = useState('')
  const s = realAdmin && apiSlice ? { ...demo, ...apiSlice } : demo
  const [q, setQ] = useState(''); const [statusF, setStatusF] = useState('all'); const [notice, setNotice] = useState('')
  const load = useCallback(async () => {
    if (!realAdmin || !token) return
    try { setApiSlice(await loadExams(token)); setApiError('') } catch (err) { setApiError(errMsg(err)) }
  }, [realAdmin, token])
  useEffect(() => { void load() }, [load])
  const filtered = useMemo(() => s.exams.filter((e) => (!q || e.title.toLowerCase().includes(q.toLowerCase())) && (statusF === 'all' || e.status === statusF)), [s, q, statusF])
  const paged = usePaged(filtered, 8)
  async function setStatus(id: string, status: ExamStatus) {
    if (realAdmin && token) {
      // Real mode: questions slice is not loaded here, so rely on the server's 422 message via catch -> notice.
      try { await adminExamsApi.setStatus(token, id, status); setNotice(`Exam marked ${status}.`); void load() } catch (err) { setNotice(errMsg(err)) }
      return
    }
    const exam = s.exams.find((e) => e.id === id)
    if (status === 'published' && exam) {
      const bad = exam.questionIds.filter((qid) => s.questions.find((x) => x.id === qid)?.status !== 'published' && s.questions.find((x) => x.id === qid)?.status !== 'approved')
      if (bad.length) { setNotice('Demo validation: only approved/published questions may enter a published exam. Remove unapproved questions first.'); return }
    }
    mutate(`Exam ${status} (demo)`, (d) => { const r = d.exams.find((e) => e.id === id); if (r) r.status = status })
    setNotice(`Demo: exam marked ${status}.`)
  }
  return (
    <div className="space-y-4">
      <PageHeader title="Exam Management" description="Create, preview and publish exams. Published exams are locked against silent edits in the backend stage." action={<Link to="/admin/exams/new" className={btnPrimary}><Plus className="h-4 w-4" /> Create Exam</Link>} />
      {realAdmin ? <LiveNote /> : <DemoNotice />}
      <ApiErrorBanner message={apiError} />
      {notice && <p role="status" className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">{notice}</p>}
      <Card>
        <div className="mb-3 flex flex-wrap gap-2"><SearchBox value={q} onChange={setQ} placeholder="Search exams…" />
          <div className="w-40"><Select label="Status filter" value={statusF} onChange={setStatusF}><option value="all">All statuses</option>{examStatuses.map((x) => <option key={x}>{x}</option>)}</Select></div></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-[13px]">
          <thead><tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">{['Title', 'Subject', 'Questions', 'Marks', 'Duration', 'Attempts', 'Status', 'Actions'].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
          <tbody>{paged.slice.length === 0 && <EmptyRow colSpan={8} text="No exams match." />}
            {paged.slice.map((e) => (
              <tr key={e.id} className="border-b border-slate-100"><td className="py-2.5 pr-3 font-semibold text-slate-900">{e.title}</td>
                <td className="py-2.5 pr-3">{s.subjects.find((x) => x.id === e.subjectId)?.nameBn ?? '—'}</td><td className="py-2.5 pr-3">{e.questionCount}</td>
                <td className="py-2.5 pr-3">{e.totalMarks}</td><td className="py-2.5 pr-3">{e.durationMinutes} min</td><td className="py-2.5 pr-3">{e.attempts}</td>
                <td className="py-2.5 pr-3"><Badge tone={statusTone(e.status)}>{e.status}</Badge></td>
                <td className="py-2.5"><div className="flex flex-wrap gap-1">
                  <Link to={`/admin/exams/${e.id}`} className={btnSmall}><Eye className="h-3.5 w-3.5" /> Preview</Link>
                  <Link to={`/admin/exams/${e.id}/edit`} className={btnSmall}><Pencil className="h-3.5 w-3.5" /> Edit</Link>
                  {e.status !== 'published' && <button type="button" onClick={() => setStatus(e.id, 'published')} className={btnSmall}>Publish</button>}
                  {e.status === 'draft' && <button type="button" onClick={() => setStatus(e.id, 'scheduled')} className={btnSmall}>Schedule</button>}
                  {e.status === 'published' && <button type="button" onClick={() => setStatus(e.id, 'closed')} className={btnSmall}>Close</button>}
                  <button type="button" onClick={() => setStatus(e.id, 'archived')} className={btnSmall}>Archive</button>
                </div></td></tr>
            ))}</tbody></table></div>
        <Pagination page={paged.page} totalPages={paged.totalPages} onPage={paged.setPage} />
      </Card>
    </div>
  )
}

const steps = ['Basic', 'Syllabus', 'Questions', 'Settings', 'Preview & Publish']

export function ExamFormPage() {
  const { id } = useParams(); const navigate = useNavigate(); const demo = useAdminState(); const { token, realAdmin } = useRealAdmin()
  const [apiSlice, setApiSlice] = useState<Pick<AdminState, 'questions' | 'classes' | 'curricula' | 'subjects' | 'chapters' | 'topics'> | null>(null)
  const [academic, setAcademic] = useState<AcademicSlice | null>(null); const [apiError, setApiError] = useState('')
  const s = realAdmin && apiSlice ? { ...demo, ...apiSlice } : demo
  const existing = id ? s.exams.find((e) => e.id === id) : undefined
  const [step, setStep] = useState(0)
  const [cascade, setCascade] = useState<CascadeValue>(() => existing ? { classId: existing.classId, curriculumVersionId: existing.curriculumVersionId, subjectId: existing.subjectId, chapterId: existing.chapterIds[0] ?? '', topicId: '' } : firstCascade(demo))
  const [title, setTitle] = useState(existing?.title ?? ''); const [description, setDescription] = useState(existing?.description ?? '')
  const [chapterIds, setChapterIds] = useState<string[]>(existing?.chapterIds ?? []); const [topicIds, setTopicIds] = useState<string[]>(existing?.topicIds ?? [])
  const [types, setTypes] = useState<QuestionType[]>(existing?.questionTypes ?? ['mcq'])
  const [questionIds, setQuestionIds] = useState<string[]>(existing?.questionIds ?? [])
  const [autoSelect, setAutoSelect] = useState(existing?.autoSelect ?? false)
  const [diffDist, setDiffDist] = useState<Record<Difficulty, number>>(existing?.difficultyDistribution ?? { easy: 40, medium: 40, hard: 20 })
  const [totalMarks, setTotalMarks] = useState(String(existing?.totalMarks ?? 10)); const [duration, setDuration] = useState(String(existing?.durationMinutes ?? 30))
  const [startAt, setStartAt] = useState(existing?.startAt ?? ''); const [endAt, setEndAt] = useState(existing?.endAt ?? '')
  const [attemptLimit, setAttemptLimit] = useState(String(existing?.attemptLimit ?? 3))
  const [randQ, setRandQ] = useState(existing?.randomizeQuestions ?? true); const [randO, setRandO] = useState(existing?.randomizeOptions ?? true); const [showExp, setShowExp] = useState(existing?.showExplanations ?? true)
  const [status, setStatus] = useState<ExamStatus>(existing?.status ?? 'draft')
  const [errors, setErrors] = useState<string[]>([])

  const load = useCallback(async () => {
    if (!realAdmin || !token) return
    try {
      const [ac, qs] = await Promise.all([loadAcademic(token), loadQuestions(token)])
      setAcademic(ac); setApiSlice({ questions: qs.questions, classes: ac.classes, curricula: ac.curricula, subjects: ac.subjects, chapters: ac.chapters, topics: ac.topics }); setApiError('')
    } catch (err) { setApiError(errMsg(err)) }
  }, [realAdmin, token])
  useEffect(() => { void load() }, [load])

  const cascadeInitRef = useRef(false)
  useEffect(() => {
    if (realAdmin && academic && !id && !cascadeInitRef.current) { cascadeInitRef.current = true; setCascade(firstCascadeFrom(academic)) }
  }, [realAdmin, academic, id])

  const examInitRef = useRef(false)
  useEffect(() => {
    if (!realAdmin || !token || !id || examInitRef.current) return
    examInitRef.current = true
    void (async () => {
      try {
        const m = mapExam((await adminExamsApi.preview(token, id)) as unknown as Parameters<typeof mapExam>[0])
        setCascade({ classId: m.classId, curriculumVersionId: m.curriculumVersionId, subjectId: m.subjectId, chapterId: m.chapterIds[0] ?? '', topicId: '' })
        setTitle(m.title); setDescription(m.description ?? ''); setChapterIds(m.chapterIds); setTopicIds(m.topicIds)
        setTypes(m.questionTypes?.length ? m.questionTypes : ['mcq']); setQuestionIds(m.questionIds); setAutoSelect(m.autoSelect)
        setDiffDist(m.difficultyDistribution ?? { easy: 40, medium: 40, hard: 20 })
        setTotalMarks(String(m.totalMarks)); setDuration(String(m.durationMinutes))
        setStartAt(m.startAt ? m.startAt.slice(0, 16) : ''); setEndAt(m.endAt ? m.endAt.slice(0, 16) : '')
        setAttemptLimit(String(m.attemptLimit)); setRandQ(m.randomizeQuestions); setRandO(m.randomizeOptions); setShowExp(m.showExplanations); setStatus(m.status)
      } catch (err) { examInitRef.current = false; setApiError(errMsg(err)) }
    })()
  }, [realAdmin, token, id])

  const eligible = s.questions.filter((q) => ['approved', 'published'].includes(q.status) && (!cascade.subjectId || q.subjectId === cascade.subjectId))
  const chapterOptions = s.chapters.filter((c) => !cascade.subjectId || c.subjectId === cascade.subjectId)
  const topicOptions = s.topics.filter((t) => chapterIds.length === 0 || chapterIds.includes(t.chapterId))
  const toggle = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

  function validate(forPublish: boolean): string[] {
    const errs: string[] = []
    if (!title.trim()) errs.push('Exam title is required.')
    if (!cascade.classId || !cascade.subjectId) errs.push('Class/curriculum/subject required.')
    if (forPublish) {
      if (questionIds.length === 0 && !autoSelect) errs.push('Select at least one approved question (or enable automatic selection).')
      const bad = questionIds.filter((qid) => !eligible.some((q) => q.id === qid))
      if (bad.length) errs.push('Only approved questions can enter a published exam.')
    }
    return errs
  }
  async function save(e?: FormEvent) { e?.preventDefault(); const errs = validate(status === 'published'); setErrors(errs); if (errs.length) return
    if (realAdmin && token) {
      const body = {
        title: title.trim(), description: description || undefined, status,
        classId: cascade.classId, curriculumVersionId: cascade.curriculumVersionId, subjectId: cascade.subjectId,
        chapterIds, topicIds, questionTypes: types, questionIds, autoSelect, difficultyDistribution: diffDist,
        totalMarks: Number(totalMarks || 0), durationMinutes: Number(duration || 0), questionCount: questionIds.length || 10,
        startAt: startAt || undefined, endAt: endAt || undefined, attemptLimit: Number(attemptLimit || 1),
        randomizeQuestions: randQ, randomizeOptions: randO, showExplanations: showExp,
      }
      try {
        // PATCH schema: published exams reject question changes with 409 — surfaced via setErrors below.
        if (id) await adminExamsApi.update(token, id, body); else await adminExamsApi.create(token, body)
        navigate('/admin/exams')
      } catch (err) { setErrors([errMsg(err)]) }
      return
    }
    mutate(existing ? 'Exam updated (demo)' : 'Exam created (demo)', (d) => {
      const payload = {
        id: existing?.id ?? id ?? uid('ex'), title: title.trim(), description: description || undefined, status,
        classId: cascade.classId, curriculumVersionId: cascade.curriculumVersionId, subjectId: cascade.subjectId,
        chapterIds, topicIds, questionTypes: types, questionIds, autoSelect, difficultyDistribution: diffDist,
        totalMarks: Number(totalMarks || 0), durationMinutes: Number(duration || 0), questionCount: questionIds.length || 10,
        startAt: startAt || undefined, endAt: endAt || undefined, attemptLimit: Number(attemptLimit || 1),
        randomizeQuestions: randQ, randomizeOptions: randO, showExplanations: showExp, attempts: existing?.attempts ?? 0, createdAt: existing?.createdAt ?? new Date().toISOString(),
      }
      const i = d.exams.findIndex((x) => x.id === payload.id); if (i >= 0) d.exams[i] = payload; else d.exams.unshift(payload)
    })
    navigate('/admin/exams')
  }

  return (
    <form onSubmit={save} className="space-y-4" noValidate>
      <PageHeader title={`${id ? 'Edit Exam' : 'Create Exam'}${realAdmin ? '' : ' (demo)'}`} description="Wizard: Basic → Syllabus → Questions → Settings → Preview & Publish." action={<Link to="/admin/exams" className={btnSecondary}>← Exams</Link>} />
      {realAdmin ? <LiveNote /> : <DemoNotice />}
      <ApiErrorBanner message={apiError} />
      {errors.length > 0 && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[13px] text-rose-800">{errors.map((x) => <p key={x}>• {x}</p>)}</div>}
      <ol className="flex flex-wrap gap-1" aria-label="Exam wizard steps">{steps.map((label, i) => (
        <li key={label}><button type="button" onClick={() => setStep(i)} aria-current={step === i ? 'step' : undefined} className={`rounded-lg px-3 py-2 text-[12px] font-semibold ${step === i ? 'bg-[#0B2B3A] text-white' : 'border border-slate-300 bg-white text-slate-600'}`}>{i + 1}. {label}</button></li>
      ))}</ol>

      {step === 0 && <Card title="Step 1 — Basic information"><div className="space-y-3">
        <Field label="Exam title *"><input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. বীজগণিত মডেল টেস্ট ০১" /></Field>
        <Field label="Description"><textarea rows={2} className={inputCls} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
        <CascadeSelects value={cascade} onChange={setCascade} includeTopic={false} data={academic ?? undefined} />
      </div></Card>}

      {step === 1 && <Card title="Step 2 — Syllabus"><div className="space-y-3">
        <fieldset><legend className="mb-1 text-[12px] font-semibold text-slate-600">Chapters</legend><div className="flex flex-wrap gap-2">{chapterOptions.map((c) => <label key={c.id} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2 py-1.5 text-[13px]"><input type="checkbox" checked={chapterIds.includes(c.id)} onChange={() => toggle(chapterIds, setChapterIds, c.id)} />{c.nameBn}</label>)}{chapterOptions.length === 0 && <p className="text-[13px] text-slate-400">No chapters for this subject (demo data).</p>}</div></fieldset>
        <fieldset><legend className="mb-1 text-[12px] font-semibold text-slate-600">Topics</legend><div className="flex flex-wrap gap-2">{topicOptions.map((t) => <label key={t.id} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2 py-1.5 text-[13px]"><input type="checkbox" checked={topicIds.includes(t.id)} onChange={() => toggle(topicIds, setTopicIds, t.id)} />{t.nameBn}</label>)}</div></fieldset>
        <fieldset><legend className="mb-1 text-[12px] font-semibold text-slate-600">Question types</legend><div className="flex flex-wrap gap-2">{(['mcq', 'short', 'creative', 'written'] as QuestionType[]).map((t) => <label key={t} className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-2 py-1.5 text-[13px]"><input type="checkbox" checked={types.includes(t)} onChange={() => toggle(types, (v) => setTypes(v as QuestionType[]), t)} />{t}</label>)}</div></fieldset>
      </div></Card>}

      {step === 2 && <Card title="Step 3 — Questions"><div className="space-y-3">
        <label className="flex items-center gap-2 text-[13px] font-medium"><input type="checkbox" checked={autoSelect} onChange={(e) => setAutoSelect(e.target.checked)} /> Automatic question selection (by syllabus + difficulty distribution)</label>
        <fieldset><legend className="mb-1 text-[12px] font-semibold text-slate-600">Manually select approved questions ({eligible.length} eligible)</legend>
          <div className="max-h-64 space-y-1 overflow-y-auto rounded-lg border border-slate-200 p-2">{eligible.map((q) => (
            <label key={q.id} className="flex items-start gap-2 rounded-md px-2 py-1.5 text-[13px] hover:bg-slate-50"><input type="checkbox" checked={questionIds.includes(q.id)} onChange={() => toggle(questionIds, setQuestionIds, q.id)} /><span><span className="line-clamp-2">{q.text}</span><span className="text-[11px] text-slate-400">{q.type} · {q.difficulty} · {q.totalMarks} marks · {q.status}</span></span></label>
          ))}{eligible.length === 0 && <p className="p-2 text-[13px] text-slate-400">No approved questions for this subject yet — approve some in the Question Bank.</p>}</div></fieldset>
        <div className="grid gap-3 sm:grid-cols-3">{(['easy', 'medium', 'hard'] as Difficulty[]).map((k) => (
          <Field key={k} label={`${k} distribution %`}><input type="number" min="0" max="100" className={inputCls} value={diffDist[k]} onChange={(e) => setDiffDist({ ...diffDist, [k]: Number(e.target.value) })} /></Field>
        ))}</div>
        <p className="text-[12px] text-slate-500">Distribution total: {diffDist.easy + diffDist.medium + diffDist.hard}% (backend validates = 100 and prevents excessive repetition). Selected: {questionIds.length}</p>
      </div></Card>}

      {step === 3 && <Card title="Step 4 — Exam settings"><div className="grid gap-3 sm:grid-cols-2">
        <Field label="Total marks"><input type="number" className={inputCls} value={totalMarks} onChange={(e) => setTotalMarks(e.target.value)} /></Field>
        <Field label="Duration (minutes)"><input type="number" className={inputCls} value={duration} onChange={(e) => setDuration(e.target.value)} /></Field>
        <Field label="Available from"><input type="datetime-local" className={inputCls} value={startAt} onChange={(e) => setStartAt(e.target.value)} /></Field>
        <Field label="Available until"><input type="datetime-local" className={inputCls} value={endAt} onChange={(e) => setEndAt(e.target.value)} /></Field>
        <Field label="Attempt limit"><input type="number" min="1" className={inputCls} value={attemptLimit} onChange={(e) => setAttemptLimit(e.target.value)} /></Field>
        <Field label="Status"><Select label="Exam status" value={status} onChange={(v) => setStatus(v as ExamStatus)}>{examStatuses.map((x) => <option key={x}>{x}</option>)}</Select></Field>
        <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={randQ} onChange={(e) => setRandQ(e.target.checked)} /> Randomize question order</label>
        <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={randO} onChange={(e) => setRandO(e.target.checked)} /> Randomize options (MCQ)</label>
        <label className="flex items-center gap-2 text-[13px]"><input type="checkbox" checked={showExp} onChange={(e) => setShowExp(e.target.checked)} /> Show explanations after submission</label>
      </div></Card>}

      {step === 4 && <Card title="Step 5 — Student-facing preview & publish">
        <div className="mx-auto max-w-2xl rounded-2xl border border-slate-300 bg-white p-5 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[#08749D]">Student preview (demo)</p>
          <h3 className="mt-1 text-[18px] font-bold">{title || 'Untitled exam'}</h3>
          <p className="text-[13px] text-slate-500">{description || 'No description.'}</p>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-[13px] sm:grid-cols-4">
            <div className="rounded-lg bg-slate-50 p-2"><dt className="text-[11px] text-slate-400">Marks</dt><dd className="font-bold">{totalMarks}</dd></div>
            <div className="rounded-lg bg-slate-50 p-2"><dt className="text-[11px] text-slate-400">Duration</dt><dd className="font-bold">{duration} min</dd></div>
            <div className="rounded-lg bg-slate-50 p-2"><dt className="text-[11px] text-slate-400">Questions</dt><dd className="font-bold">{questionIds.length || (autoSelect ? 'Auto' : 0)}</dd></div>
            <div className="rounded-lg bg-slate-50 p-2"><dt className="text-[11px] text-slate-400">Attempts</dt><dd className="font-bold">{attemptLimit}</dd></div>
          </dl>
          <div className="mt-4 space-y-2">{questionIds.slice(0, 3).map((qid, i) => { const q = s.questions.find((x) => x.id === qid); return q ? <div key={qid} className="rounded-lg border border-slate-100 p-3 text-[13px]"><p className="font-semibold">Q{i + 1}. {q.text}</p>{q.type === 'mcq' && <ol className="mt-1 list-[upper-alpha] pl-5 text-slate-500">{(q.options ?? []).map((o) => <li key={o}>{o}</li>)}</ol>}</div> : null })}{questionIds.length === 0 && <p className="text-[13px] text-slate-400">{autoSelect ? 'Questions will be auto-selected at publish time (demo).' : 'No questions selected yet.'}</p>}</div>
        </div>
      </Card>}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" disabled={step === 0} onClick={() => setStep(Math.max(0, step - 1))} className={`${btnSecondary} disabled:opacity-40`}>← Previous</button>
        <span className="text-[12px] text-slate-400">Step {step + 1} of {steps.length}</span>
        {step < 4 ? <button type="button" onClick={() => setStep(step + 1)} className={btnPrimary}>Next →</button> : <button type="submit" className={btnPrimary}>{realAdmin ? 'Save exam' : 'Save exam (demo)'}</button>}
      </div>
    </form>
  )
}

export function ExamPreviewPage() {
  const { id } = useParams(); const demo = useAdminState(); const { token, realAdmin } = useRealAdmin()
  const [apiSlice, setApiSlice] = useState<Pick<AdminState, 'questions'> | null>(null); const [apiError, setApiError] = useState(''); const [liveExam, setLiveExam] = useState<Exam | null>(null)
  const s = realAdmin && apiSlice ? { ...demo, ...apiSlice } : demo
  const load = useCallback(async () => {
    if (!realAdmin || !token || !id) return
    try {
      const [raw, qs] = await Promise.all([adminExamsApi.preview(token, id), loadQuestions(token)])
      setLiveExam(mapExam(raw as unknown as Parameters<typeof mapExam>[0])); setApiSlice({ questions: qs.questions }); setApiError('')
    } catch (err) { setApiError(errMsg(err)) }
  }, [realAdmin, token, id])
  useEffect(() => { void load() }, [load])
  const exam = liveExam ?? s.exams.find((e) => e.id === id)
  if (!exam) return <Card><ApiErrorBanner message={apiError} /><p className="text-[13px] text-slate-500">Exam not found{realAdmin ? '' : ' in demo data'}. <Link className="text-sky-700 underline" to="/admin/exams">Back to exams</Link></p></Card>
  return (
    <div className="space-y-4">
      <PageHeader title={exam.title} description={realAdmin ? 'Student-facing preview' : 'Student-facing preview (demo)'} action={<span className="flex gap-2"><Link to={`/admin/exams/${exam.id}/edit`} className={btnSecondary}>Edit</Link><Link to="/admin/exams" className={btnSecondary}>← All exams</Link></span>} />
      {realAdmin ? <LiveNote /> : <DemoNotice />}
      <ApiErrorBanner message={apiError} />
      <Card title={`Status: ${exam.status} · ${exam.totalMarks} marks · ${exam.durationMinutes} minutes · ${exam.attempts} attempts`}>
        <div className="space-y-3">{exam.questionIds.map((qid, i) => { const q = s.questions.find((x) => x.id === qid); if (!q) return null; return (
          <div key={qid} className="rounded-xl border border-slate-100 p-3 text-[13px]"><p className="font-semibold">Q{i + 1}. {q.text}</p>
            {q.type === 'mcq' && <ol className="mt-1 list-[upper-alpha] pl-5 text-slate-500">{(q.options ?? []).map((o) => <li key={o}>{o}</li>)}</ol>}
            {q.type === 'written' && <p className="mt-2 rounded-lg border border-dashed border-slate-300 p-3 text-slate-400">Student uploads answer image here (demo placeholder).</p>}
          </div>) })}
          {exam.questionIds.length === 0 && <p className="text-[13px] text-slate-400">No questions attached (auto-select: {exam.autoSelect ? 'yes' : 'no'}).</p>}
        </div>
      </Card>
    </div>
  )
}
