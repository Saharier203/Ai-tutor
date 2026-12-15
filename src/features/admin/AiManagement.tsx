import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Bot, Loader2, RefreshCw, Sparkles } from 'lucide-react'
import { mutate, uid, useAdminState } from '../../services/adminDemoService'
import type { AdminState, GradingItem, QuestionType } from '../../types/admin'
import { Badge, BarList, btnPrimary, btnSecondary, btnSmall, Card, DemoNotice, EmptyRow, Field, inputCls, PageHeader, SearchBox, Select, statusTone } from '../../components/admin/AdminUi'
import { CascadeSelects, firstCascade, firstCascadeFrom, type CascadeValue } from './cascade'
import { loadAcademic, loadAiUsage, loadGrading, loadGradings, loadQuestions, useRealAdmin, type AcademicSlice } from './adminData'
import { adminAiApi, adminGradingsApi, adminQuestionsApi } from '../../services/adminApi'
import { ApiError } from '../../services/apiClient'

const errMsg = (err: unknown) => (err instanceof ApiError ? err.message : err instanceof Error ? err.message : 'Request failed')
function LiveNote() { return <p role="note" className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">Live data — showing records from the backend API.</p> }
function ApiErrorBanner({ message }: { message: string }) { return message ? <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[13px] text-rose-800">{message}</p> : null }

export function AiGeneratePage() {
  const s = useAdminState()
  const { token, realAdmin } = useRealAdmin()
  const [academic, setAcademic] = useState<AcademicSlice | null>(null); const [apiError, setApiError] = useState('')
  const load = useCallback(async () => {
    if (!realAdmin || !token) return
    try { setAcademic(await loadAcademic(token)); setApiError('') } catch (err) { setApiError(errMsg(err)) }
  }, [realAdmin, token])
  useEffect(() => { void load() }, [load])
  const [cascade, setCascade] = useState<CascadeValue>(() => firstCascade(s))
  const cascadeInitRef = useRef(false)
  useEffect(() => {
    if (realAdmin && academic && !cascadeInitRef.current) { cascadeInitRef.current = true; setCascade(firstCascadeFrom(academic)) }
  }, [realAdmin, academic])
  const [type, setType] = useState<QuestionType>('mcq'); const [count, setCount] = useState('3'); const [language, setLanguage] = useState('bn')
  const [instructions, setInstructions] = useState(''); const [sourceName, setSourceName] = useState('')
  const [busy, setBusy] = useState(false); const [notice, setNotice] = useState('')
  const [previewQuestions, setPreviewQuestions] = useState<{ text?: string; type?: string; difficulty?: string; totalMarks?: number; options?: string[] }[]>([])
  async function generate(e: FormEvent) {
    e.preventDefault(); setBusy(true); setNotice(''); setPreviewQuestions([])
    // Real backend path (Stage D): only with a genuine staff/admin Bearer session.
    // Placement (class/curriculum/subject) is OPTIONAL: the server derives
    // class+curriculum from the subject; with no subject it returns preview-only results.
    if (realAdmin && token) {
      try {
        const result = await adminAiApi.generate(token, {
          classId: cascade.classId || undefined, curriculumVersionId: cascade.curriculumVersionId || undefined, subjectId: cascade.subjectId || undefined,
          chapterId: cascade.chapterId || undefined, topicId: cascade.topicId || undefined,
          type, count: Number(count || 1), language, instructions: instructions || undefined, sourceText: instructions || undefined,
        }) as { savedQuestionIds?: string[]; rejected?: number; placementSaved?: boolean; questions?: { text?: string; type?: string; difficulty?: string; totalMarks?: number; options?: string[] }[] }
        setBusy(false)
        if (result.placementSaved && (result.savedQuestionIds?.length ?? 0) > 0) {
          setNotice(`Backend AI generation complete: ${result.savedQuestionIds?.length} question(s) saved as Pending Approval (${result.rejected ?? 0} rejected by schema validation). Review them before publishing.`)
        } else {
          setPreviewQuestions(result.questions ?? [])
          setNotice(`Backend AI generation complete: ${result.questions?.length ?? 0} question(s) generated (${result.rejected ?? 0} rejected by schema validation). No subject placement was selected, so these are PREVIEW ONLY and were not saved to the Question Bank — select a subject to save generated questions as Pending Approval.`)
        }
        return
      } catch (err) {
        setBusy(false)
        setNotice(err instanceof ApiError && err.status === 503
          ? 'AI provider not configured on the server — no questions were generated. Set a free key (GEMINI_API_KEY / GROQ_API_KEY / OPENROUTER_API_KEY) or AI_PROVIDER=ollama in backend/.env to enable real AI generation.'
          : `Backend AI generation failed: ${err instanceof Error ? err.message : 'unknown error'}. No demo questions were created for this attempt.`)
        return
      }
    }
    await new Promise((r) => setTimeout(r, 900)) // simulated latency — clearly labelled demo, no Claude connection
    const n = Math.min(10, Math.max(1, Number(count || 1)))
    mutate(`AI generation requested (demo, ${n} question(s))`, (d) => {
      for (let i = 0; i < n; i++) {
        d.questions.unshift({
          id: uid('q'), type, status: 'pending', source: 'ai',
          classId: cascade.classId || 'class-9', curriculumVersionId: cascade.curriculumVersionId, subjectId: cascade.subjectId, chapterId: cascade.chapterId, topicId: cascade.topicId || undefined,
          text: type === 'mcq' ? `DEMO AI MCQ ${i + 1}: generated sample question (not real Claude output) — must be reviewed.` : `DEMO AI ${type} question ${i + 1} (sample, not real Claude output).`,
          difficulty: i % 3 === 0 ? 'easy' : i % 3 === 1 ? 'medium' : 'hard', totalMarks: type === 'written' ? 5 : 1, language: language === 'en' ? 'en' : 'bn',
          ...(type === 'mcq' ? { options: ['Option A (demo)', 'Option B (demo)', 'Option C (demo)', 'Option D (demo)'], correctOptions: [0], multipleSelect: false, explanation: 'DEMO explanation — verify before approving.' } : {}),
          ...(type === 'written' ? { modelAnswer: 'DEMO model answer — complete the rubric before grading is enabled.', rubric: [{ id: uid('rp'), text: 'DEMO rubric point', marks: 5 }] } : {}),
          createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
        })
      }
    })
    setBusy(false); setNotice(`Demo generation complete: ${n} sample question(s) saved as Pending Approval. Claude is NOT connected in this stage — review/edit each one before approving.`)
  }
  return (
    <div className="space-y-4">
      <PageHeader title={realAdmin ? 'AI Question Generation' : 'AI Question Generation (Demo Simulation)'} description="Placement (class/curriculum/subject) is optional — the server derives class + curriculum from the subject. AI-generated questions stay unpublished until a staff member approves them." />
      <DemoNotice>{realAdmin ? 'Signed in as staff/admin: "Generate" calls the real backend AI service (POST /admin/ai/generate). With no provider key configured on the server it returns 503 and creates nothing.' : 'Demo simulation (no real admin session). Signed-in staff/admin users call the real backend AI service instead.'}</DemoNotice>
      <ApiErrorBanner message={apiError} />
      <Card title="Generation request">
        <form onSubmit={generate} className="space-y-3">
          <CascadeSelects value={cascade} onChange={setCascade} data={academic ?? undefined} curriculumOptional />
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Question type"><Select label="Question type" value={type} onChange={(v) => setType(v as QuestionType)}><option value="mcq">MCQ</option><option value="short">Short Answer</option><option value="creative">Creative (সৃজনশীল)</option><option value="written">Written</option></Select></Field>
            <Field label="Number of questions (1–10 demo)"><input type="number" min="1" max="10" className={inputCls} value={count} onChange={(e) => setCount(e.target.value)} /></Field>
            <Field label="Language"><Select label="Language" value={language} onChange={setLanguage}><option value="bn">বাংলা</option><option value="en">English</option></Select></Field>
          </div>
          <Field label="Instructions / source text"><textarea rows={4} className={inputCls} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Paste instructions or source material text…" /></Field>
          <Field label="Or upload source PDF/Word (demo: name only, extraction in Stage C)"><input type="file" accept=".pdf,.doc,.docx" aria-label="Upload source document" className="text-[13px]" onChange={(e) => setSourceName(e.target.files?.[0]?.name ?? '')} /></Field>
          {sourceName && <p className="text-[12px] text-amber-700">Demo: “{sourceName}” noted but NOT extracted/parsed in the frontend stage.</p>}
          <button type="submit" disabled={busy} className={btnPrimary}>{busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Generating questions…</> : <><Sparkles className="h-4 w-4" /> Generate questions</>}</button>
          {!cascade.subjectId && <span className="ml-2 text-[12px] text-amber-700">No subject selected — generation still works; results are preview-only and not saved to the Question Bank.</span>}
          {cascade.subjectId && !cascade.curriculumVersionId && <span className="ml-2 text-[12px] text-sky-700">Curriculum is optional — it will be auto-derived from the selected subject.</span>}
        </form>
      </Card>
      {notice && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13px] text-emerald-900">{notice} <Link className="font-bold underline" to="/admin/ai/approval">Go to Question Approval →</Link></div>}
      {previewQuestions.length > 0 && (
        <Card title="Generated preview (not saved — no subject placement)">
          <div className="space-y-3">
            {previewQuestions.map((q, i) => (
              <div key={i} className="rounded-xl border border-slate-200 p-3 text-[13px]">
                <div className="flex flex-wrap gap-2"><Badge>{q.type ?? type}</Badge><Badge tone="slate">{q.difficulty ?? ''}</Badge><Badge tone="slate">{q.totalMarks ?? ''} marks</Badge></div>
                <p className="mt-1.5 font-semibold text-slate-900">{q.text}</p>
                {q.options && <ol className="mt-1 list-[upper-alpha] pl-6 text-slate-600">{q.options.map((o) => <li key={o}>{o}</li>)}</ol>}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}

export function AiApprovalPage() {
  const demo = useAdminState(); const { token, realAdmin } = useRealAdmin()
  const [apiSlice, setApiSlice] = useState<Pick<AdminState, 'questions'> | null>(null); const [apiError, setApiError] = useState(''); const [notice, setNotice] = useState('')
  const s = realAdmin && apiSlice ? { ...demo, ...apiSlice } : demo
  const load = useCallback(async () => {
    if (!realAdmin || !token) return
    try { setApiSlice(await loadQuestions(token)); setApiError('') } catch (err) { setApiError(errMsg(err)) }
  }, [realAdmin, token])
  useEffect(() => { void load() }, [load])
  const [query, setQuery] = useState('')
  const pending = s.questions.filter((q) => query === '' || q.text.toLowerCase().includes(query.toLowerCase()))
  async function act(id: string, status: 'approved' | 'archived') {
    if (realAdmin && token) {
      try { await adminQuestionsApi.setStatus(token, id, status); setNotice(`Question ${status}.`); void load() } catch (err) { setNotice(errMsg(err)) }
      return
    }
    mutate(`AI question ${status} (demo)`, (d) => { const r = d.questions.find((x) => x.id === id); if (r) { r.status = status; r.updatedAt = new Date().toISOString() } })
  }
  return (
    <div className="space-y-4">
      <PageHeader title="Question Approval" description="Review AI-generated (demo) and other pending questions. Approve, reject, or edit before they reach the Question Bank as published." />
      {realAdmin ? <LiveNote /> : <DemoNotice>AI-generated questions must remain unpublished until an authorized staff member approves them.</DemoNotice>}
      <ApiErrorBanner message={apiError} />
      {notice && <p role="status" className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">{notice}</p>}
      <Card>
        <div className="mb-3"><SearchBox value={query} onChange={setQuery} placeholder="Search pending questions…" /></div>
        <div className="space-y-3">{pending.map((q) => (
          <div key={q.id} className="rounded-xl border border-slate-200 p-3">
            <div className="flex flex-wrap items-center gap-2"><Badge tone={statusTone(q.status)}>{q.status}</Badge><Badge>{q.type}</Badge><Badge tone="violet">{q.source === 'ai' ? 'AI (demo)' : q.source}</Badge><span className="text-[11px] text-slate-400">{q.difficulty} · {q.totalMarks} marks</span></div>
            <p className="mt-1.5 text-[13px] font-semibold text-slate-900">{q.text}</p>
            {q.options && <ol className="mt-1 list-[upper-alpha] pl-6 text-[13px] text-slate-600">{q.options.map((o, i) => <li key={i} className={q.correctOptions?.includes(i) ? 'font-bold text-emerald-700' : ''}>{o}</li>)}</ol>}
            {q.modelAnswer && <p className="mt-1 text-[13px] text-slate-600"><strong>Model answer:</strong> {q.modelAnswer}</p>}
            <div className="mt-2 flex flex-wrap gap-2">
              <Link to={`/admin/questions/${q.id}/edit`} className={btnSecondary}>Edit</Link>
              <button type="button" onClick={() => void act(q.id, 'approved')} className={btnPrimary}>{realAdmin ? 'Approve' : 'Approve (demo)'}</button>
              <button type="button" onClick={() => void act(q.id, 'archived')} className="inline-flex items-center rounded-lg border border-rose-300 px-3 py-2 text-[13px] font-semibold text-rose-700 hover:bg-rose-50">Reject / Archive</button>
            </div>
          </div>
        ))}{pending.length === 0 && <p className="text-[13px] text-slate-400">No questions match.</p>}</div>
      </Card>
    </div>
  )
}

export function GradingQueuePage() {
  const demo = useAdminState(); const { token, realAdmin } = useRealAdmin()
  const [apiSlice, setApiSlice] = useState<Pick<AdminState, 'gradings'> | null>(null); const [apiError, setApiError] = useState('')
  const s = realAdmin && apiSlice ? { ...demo, ...apiSlice } : demo
  const load = useCallback(async () => {
    if (!realAdmin || !token) return
    try { setApiSlice(await loadGradings(token)); setApiError('') } catch (err) { setApiError(errMsg(err)) }
  }, [realAdmin, token])
  useEffect(() => { void load() }, [load])
  const [statusF, setStatusF] = useState('all'); const [query, setQuery] = useState('')
  const items = s.gradings.filter((g) => (statusF === 'all' || g.status === statusF) && (!query || g.studentName.toLowerCase().includes(query.toLowerCase()) || g.examTitle.toLowerCase().includes(query.toLowerCase())))
  return (
    <div className="space-y-4">
      <PageHeader title="Grading Queue — Manual Review" description="AI evaluations needing review, retries, or resubmission. Original AI results and reviewer changes stay separate in the backend design." />
      {realAdmin ? <LiveNote /> : <DemoNotice>Simulated grading data only — no real Claude evaluation runs in this stage.</DemoNotice>}
      <ApiErrorBanner message={apiError} />
      <Card>
        <div className="mb-3 flex flex-wrap gap-2"><SearchBox value={query} onChange={setQuery} placeholder="Search student / exam…" />
          <div className="w-44"><Select label="Grading status filter" value={statusF} onChange={setStatusF}><option value="all">All statuses</option>{['queued', 'processing', 'completed', 'failed', 'needs_review', 'needs_resubmission'].map((x) => <option key={x}>{x}</option>)}</Select></div></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[800px] text-left text-[13px]">
          <thead><tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">{['Student', 'Exam / Subject', 'Question', 'Submitted', 'Status', 'Confidence', 'Action'].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
          <tbody>{items.length === 0 && <EmptyRow colSpan={7} text="Queue is empty for this filter." />}
            {items.map((g) => (
              <tr key={g.id} className="border-b border-slate-100"><td className="py-2.5 pr-3 font-semibold">{g.studentName}</td><td className="py-2.5 pr-3">{g.examTitle}<span className="block text-[11px] text-slate-400">{g.subjectName}</span></td>
                <td className="max-w-[220px] py-2.5 pr-3"><span className="line-clamp-2">{g.questionText}</span></td><td className="whitespace-nowrap py-2.5 pr-3">{g.submittedAt.slice(0, 10)}</td>
                <td className="py-2.5 pr-3"><Badge tone={statusTone(g.status)}>{g.status.replace('_', ' ')}</Badge></td>
                <td className="py-2.5 pr-3">{g.confidence === null ? '—' : `${Math.round(g.confidence * 100)}%`}</td>
                <td className="py-2.5"><Link to={`/admin/ai/grading/${g.id}`} className={btnSmall}><Bot className="h-3.5 w-3.5" /> Review</Link></td></tr>
            ))}</tbody></table></div>
      </Card>
    </div>
  )
}

export function GradingDetailPage() {
  const { id } = useParams(); const demo = useAdminState(); const { token, realAdmin } = useRealAdmin()
  const [apiSlice, setApiSlice] = useState<Pick<AdminState, 'gradings'> | null>(null); const [apiError, setApiError] = useState(''); const [liveItem, setLiveItem] = useState<GradingItem | null>(null)
  const s = realAdmin && apiSlice ? { ...demo, ...apiSlice } : demo
  const [marks, setMarks] = useState(''); const [feedback, setFeedback] = useState(''); const [notice, setNotice] = useState('')
  const load = useCallback(async () => {
    if (!realAdmin || !token || !id) return
    try { const item = await loadGrading(token, id); setLiveItem(item); setApiSlice({ gradings: [item] }); setApiError('') } catch (err) { setApiError(errMsg(err)) }
  }, [realAdmin, token, id])
  useEffect(() => { void load() }, [load])
  const g = liveItem ?? s.gradings.find((x) => x.id === id)
  if (!g) return <Card><ApiErrorBanner message={apiError} /><p className="text-[13px] text-slate-500">Grading item not found{realAdmin ? '' : ' (demo)'}. <Link className="text-sky-700 underline" to="/admin/ai/grading">Back to queue</Link></p></Card>
  const question = s.questions.find((q) => q.text === g.questionText) ?? s.questions.find((q) => q.type === 'written')
  async function auto() { if (!g) return; const awarded = marks === '' ? (g.aiResult?.awardedMarks ?? 0) : Number(marks)
    if (!(awarded >= 0) || awarded > g.maxMarks) { setNotice(`Marks must be between 0 and ${g.maxMarks}.`); return }
    if (realAdmin && token) {
      try {
        if (marks !== '' || feedback) await adminGradingsApi.manualReview(token, g.id, { awardedMarks: awarded, feedback: feedback || 'Reviewed by admin' })
        else await adminGradingsApi.approve(token, g.id)
        setNotice('Review saved.')
      } catch (err) { setNotice(errMsg(err)) }
      await load(); return
    }
    mutate('Manual review saved (demo)', (d) => { const r = d.gradings.find((x) => x.id === g.id); if (r) { r.review = { awardedMarks: awarded, feedback: feedback || 'Demo reviewer feedback', reviewer: 'Demo Admin', at: new Date().toISOString() }; r.status = 'completed' } })
    setNotice('Demo: manual review saved as a SEPARATE record — original AI result preserved below.') }
  const gradingId = g.id
  function setStatus(status: NonNullable<typeof g>['status'], msg: string) { mutate(msg, (d) => { const r = d.gradings.find((x) => x.id === gradingId); if (r) r.status = status }); setNotice(`Demo: ${msg}`) }
  async function requestResubmission() {
    if (realAdmin && token) {
      try { await adminGradingsApi.requestResubmission(token, gradingId); setNotice('Resubmission requested.') } catch (err) { setNotice(errMsg(err)) }
      await load(); return
    }
    setStatus('needs_resubmission', 'Resubmission requested (demo)')
  }
  async function retry() {
    if (realAdmin && token) {
      // Retry may return 503 if the AI provider is unconfigured — show the message, then reload.
      let msg = 'Evaluation retry queued.'
      try { await adminGradingsApi.retry(token, gradingId) } catch (err) { msg = errMsg(err) }
      setNotice(msg); await load(); return
    }
    setStatus('queued', 'Evaluation retry queued (demo)')
  }
  async function rejectEvaluation() {
    if (realAdmin && token) {
      // Real-mode Reject: no dedicated reject endpoint — record a manual review keeping the AI marks
      // and flagging that the evaluation needs a manual recheck.
      try { await adminGradingsApi.manualReview(token, gradingId, { awardedMarks: g?.aiResult?.awardedMarks ?? 0, feedback: 'Evaluation rejected by reviewer — needs manual recheck' }); setNotice('Evaluation rejected — recorded for manual recheck.') } catch (err) { setNotice(errMsg(err)) }
      await load(); return
    }
    setStatus('needs_review', 'Evaluation rejected → needs review (demo)')
  }
  return (
    <div className="space-y-4">
      <PageHeader title={`Review: ${g.studentName}`} description={`${g.examTitle} · ${g.subjectName}`} action={<Link to="/admin/ai/grading" className={btnSecondary}>← Grading Queue</Link>} />
      {realAdmin ? <LiveNote /> : <DemoNotice />}
      <ApiErrorBanner message={apiError} />
      {notice && <p role="status" className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">{notice}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Question, model answer & rubric (demo)">
          <div className="space-y-3 text-[13px] leading-6">
            <p><strong>Question (max {g.maxMarks}):</strong> {question?.text ?? g.questionText}</p>
            <p><strong>Model answer:</strong> {question?.modelAnswer ?? 'Demo model answer…'}</p>
            <p><strong>Rubric:</strong></p>
            {question?.rubric?.length ? <ul className="list-disc pl-5">{question.rubric.map((r) => <li key={r.id}>{r.text} — {r.marks} mark(s)</li>)}</ul> : <p className="text-slate-400">No rubric attached in demo data.</p>}
            <div><strong>Student answer image:</strong><div className="mt-1 flex h-36 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-[12px] text-slate-400">Demo placeholder — private image storage in Stage C (signed access, never public).</div></div>
          </div>
        </Card>
        <Card title="Original AI result (preserved, read-only)" action={<Badge tone={statusTone(g.status)}>{g.status}</Badge>}>
          {g.aiResult ? <div className="space-y-2 text-[13px] leading-6">
            <p><strong>Awarded:</strong> {g.aiResult.awardedMarks} / {g.maxMarks} · <strong>Confidence:</strong> {g.confidence === null ? '—' : `${Math.round(g.confidence * 100)}%`}</p>
            <p><strong>Detected answer:</strong> {g.aiResult.detectedAnswer}</p>
            <p><strong>Mistakes:</strong> {g.aiResult.mistakes.length ? g.aiResult.mistakes.join('; ') : 'None detected (demo)'}</p>
            <p><strong>Explanation:</strong> {g.aiResult.explanation}</p><p><strong>Suggested answer:</strong> {g.aiResult.suggestedAnswer}</p>
            {g.reviewReason && <p className="text-amber-700"><strong>Review reason:</strong> {g.reviewReason}</p>}
          </div> : <p className="text-[13px] text-slate-500">No AI result yet ({g.status}). {g.status === 'failed' ? 'Retry the evaluation (demo).' : 'Waiting in queue (demo).'}</p>}
          {g.review && <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-[13px]"><p className="font-bold text-emerald-900">Human review (separate record)</p><p>Marks: {g.review.awardedMarks} · By {g.review.reviewer} · {g.review.at.slice(0, 16).replace('T', ' ')}</p><p>Feedback: {g.review.feedback}</p></div>}
        </Card>
      </div>
      <Card title="Reviewer actions (demo)">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={`Corrected awarded marks (0–${g.maxMarks})`}><input type="number" min="0" max={g.maxMarks} className={inputCls} value={marks} onChange={(e) => setMarks(e.target.value)} placeholder={String(g.aiResult?.awardedMarks ?? '')} /></Field>
          <Field label="Reviewer feedback"><input className={inputCls} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Why these marks?" /></Field>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => void auto()} className={btnPrimary}>Approve AI / Save manual review</button>
          <button type="button" onClick={() => void requestResubmission()} className={btnSecondary}>Request clearer image</button>
          <button type="button" onClick={() => void retry()} className={btnSecondary}><RefreshCw className="h-4 w-4" /> Retry failed evaluation</button>
          <button type="button" onClick={() => void rejectEvaluation()} className="inline-flex items-center rounded-lg border border-rose-300 px-3 py-2 text-[13px] font-semibold text-rose-700 hover:bg-rose-50">Reject evaluation</button>
        </div>
        <p className="mt-2 text-[12px] text-slate-400">A corrected result becomes the student-visible result only after backend validation in Stage C.</p>
      </Card>
    </div>
  )
}

export function AiUsagePage() {
  const demo = useAdminState(); const { token, realAdmin } = useRealAdmin()
  const [apiSlice, setApiSlice] = useState<Pick<AdminState, 'aiUsage'> | null>(null); const [apiError, setApiError] = useState('')
  const s = realAdmin && apiSlice ? { ...demo, ...apiSlice } : demo
  const load = useCallback(async () => {
    if (!realAdmin || !token) return
    try { setApiSlice(await loadAiUsage(token)); setApiError('') } catch (err) { setApiError(errMsg(err)) }
  }, [realAdmin, token])
  useEffect(() => { void load() }, [load])
  const [featureF, setFeatureF] = useState('all'); const [from, setFrom] = useState(''); const [to, setTo] = useState('')
  const rows = s.aiUsage.filter((u) => (featureF === 'all' || u.feature === featureF) && (!from || u.date >= from) && (!to || u.date <= to))
  const total = rows.reduce((a, u) => ({ req: a.req + u.requests, ok: a.ok + u.succeeded, fail: a.fail + u.failed, inp: a.inp + u.inputTokens, out: a.out + u.outputTokens, cost: a.cost + u.costUsd, lat: a.lat + u.latencyMs }), { req: 0, ok: 0, fail: 0, inp: 0, out: 0, cost: 0, lat: 0 })
  const cards = (realAdmin ? [
    ['Total AI requests', total.req], ['Successful', total.ok], ['Failed', total.fail],
    ['Input tokens', total.inp.toLocaleString()], ['Output tokens', total.out.toLocaleString()],
    ['Estimated cost', `$${total.cost.toFixed(2)}`], ['Avg latency', rows.length ? `${Math.round(total.lat / rows.length)} ms` : '—'], ['Model', 'Live AiUsage records'],
  ] : [
    ['Total AI requests (demo)', total.req], ['Successful (demo)', total.ok], ['Failed (demo)', total.fail],
    ['Input tokens (demo)', total.inp.toLocaleString()], ['Output tokens (demo)', total.out.toLocaleString()],
    ['Estimated cost (demo)', `$${total.cost.toFixed(2)}`], ['Avg latency (demo)', rows.length ? `${Math.round(total.lat / rows.length)} ms` : '—'], ['Model (demo)', 'demo-model (not connected)'],
  ]) as [string, string | number][]
  return (
    <div className="space-y-4">
      <PageHeader title="AI Usage & Costs" description={realAdmin ? 'Live AiUsage records from the backend.' : 'All figures are labelled sample data. No real Claude usage is recorded in this stage.'} />
      {realAdmin ? <LiveNote /> : <DemoNotice>Claude is NOT connected in Stage B. Token/cost fields shown here mirror the Stage C AiUsageRecord design.</DemoNotice>}
      <ApiErrorBanner message={apiError} />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{cards.map(([k, v]) => <div key={k} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-[18px] font-bold">{v}</p><p className="text-[11px] text-slate-500">{k}</p></div>)}</div>
      <Card>
        <div className="mb-3 flex flex-wrap gap-2">
          <div className="w-40"><Select label="Feature filter" value={featureF} onChange={setFeatureF}><option value="all">All features</option><option value="generation">Question generation</option><option value="grading">Answer grading</option></Select></div>
          <label className="text-[12px] text-slate-500">From<input type="date" aria-label="From date" className={`${inputCls} mt-0.5 w-40`} value={from} onChange={(e) => setFrom(e.target.value)} /></label>
          <label className="text-[12px] text-slate-500">To<input type="date" aria-label="To date" className={`${inputCls} mt-0.5 w-40`} value={to} onChange={(e) => setTo(e.target.value)} /></label>
        </div>
        <BarList items={rows.map((u) => ({ label: `${u.date.slice(5)} ${u.feature}`, value: u.requests }))} />
        <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[720px] text-left text-[13px]">
          <thead><tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">{['Date', 'Feature', 'Requests', 'OK / Failed', 'In / Out tokens', 'Cost', 'Latency', 'Model'].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
          <tbody>{rows.length === 0 && <EmptyRow colSpan={8} text="No usage rows for this filter." />}{rows.map((u, i) => <tr key={i} className="border-b border-slate-100"><td className="py-2 pr-3">{u.date}</td><td className="py-2 pr-3">{u.feature}</td><td className="py-2 pr-3">{u.requests}</td><td className="py-2 pr-3">{u.succeeded} / {u.failed}</td><td className="py-2 pr-3">{u.inputTokens.toLocaleString()} / {u.outputTokens.toLocaleString()}</td><td className="py-2 pr-3">${u.costUsd.toFixed(2)}</td><td className="py-2 pr-3">{u.latencyMs} ms</td><td className="py-2">{u.model}</td></tr>)}</tbody></table></div>
      </Card>
    </div>
  )
}
