import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bot, ClipboardList, FileText, GraduationCap, Plus, ShieldCheck, Sparkles, Users, Wallet } from 'lucide-react'
import { useAdminState } from '../../services/adminDemoService'
import { Badge, BarList, Card, DemoNotice, PageHeader, statusTone } from '../../components/admin/AdminUi'
import { loadComplaints, loadExams, loadGradings, loadQuestions, loadReportsSummary, loadUsers, useRealAdmin } from './adminData'

type Slice = {
  summary: Awaited<ReturnType<typeof loadReportsSummary>> | null
  users: Awaited<ReturnType<typeof loadUsers>> | null
  exams: Awaited<ReturnType<typeof loadExams>> | null
  gradings: Awaited<ReturnType<typeof loadGradings>> | null
  complaints: Awaited<ReturnType<typeof loadComplaints>> | null
  questions: Awaited<ReturnType<typeof loadQuestions>> | null
}

export default function AdminDashboard() {
  const { token, realAdmin } = useRealAdmin()
  const demo = useAdminState()
  const [apiSlice, setApiSlice] = useState<Slice | null>(null)
  const [apiError, setApiError] = useState('')
  const load = useCallback(async () => {
    if (!token || !realAdmin) return
    const [summaryR, usersR, examsR, gradingsR, complaintsR, questionsR] = await Promise.allSettled([
      loadReportsSummary(token), loadUsers(token), loadExams(token), loadGradings(token), loadComplaints(token), loadQuestions(token),
    ])
    const settled = [summaryR, usersR, examsR, gradingsR, complaintsR, questionsR]
    const errors = settled.filter((r) => r.status === 'rejected').map((r) => (r.status === 'rejected' && r.reason instanceof Error ? r.reason.message : 'Failed to load from server'))
    setApiSlice({
      summary: summaryR.status === 'fulfilled' ? summaryR.value : null,
      users: usersR.status === 'fulfilled' ? usersR.value : null,
      exams: examsR.status === 'fulfilled' ? examsR.value : null,
      gradings: gradingsR.status === 'fulfilled' ? gradingsR.value : null,
      complaints: complaintsR.status === 'fulfilled' ? complaintsR.value : null,
      questions: questionsR.status === 'fulfilled' ? questionsR.value : null,
    })
    setApiError(errors[0] ?? '')
  }, [token, realAdmin])
  useEffect(() => { void load() }, [load])
  const isLive = realAdmin && apiSlice !== null
  const summary = realAdmin ? apiSlice?.summary ?? null : null
  const s = {
    ...demo,
    ...(realAdmin && apiSlice?.users ? { users: apiSlice.users.users } : {}),
    ...(realAdmin && apiSlice?.exams ? { exams: apiSlice.exams.exams } : {}),
    ...(realAdmin && apiSlice?.gradings ? { gradings: apiSlice.gradings.gradings } : {}),
    ...(realAdmin && apiSlice?.complaints ? { complaints: apiSlice.complaints.complaints } : {}),
    ...(realAdmin && apiSlice?.questions ? { questions: apiSlice.questions.questions } : {}),
  }
  const demoSuffix = isLive ? '' : ' (demo)'
  const pendingQ = s.questions.filter((q) => q.status === 'pending').length
  const pendingGrading = summary?.pendingGradings ?? s.gradings.filter((g) => ['needs_review', 'failed', 'queued'].includes(g.status)).length
  const aiCost = summary ? summary.aiUsageByFeature.reduce((a, u) => a + u.costUsd, 0) : isLive ? 0 : demo.aiUsage.reduce((a, u) => a + u.costUsd, 0)
  const revenue = summary ? summary.revenueBdt : isLive ? 0 : demo.payments.filter((p) => p.status === 'successful').reduce((a, p) => a + p.amountBdt, 0)
  const activeStudents = summary ? summary.students : s.users.filter((u) => u.role === 'student' && u.status === 'active').length
  const attemptsTotal = isLive && !apiSlice?.exams ? 0 : s.exams.reduce((a, e) => a + e.attempts, 0)
  const cards = [
    { label: `Total registered students${demoSuffix}`, value: summary?.students ?? s.users.filter((u) => u.role === 'student').length, icon: Users },
    { label: `Active students${demoSuffix}`, value: activeStudents, icon: Users },
    { label: `Total questions${demoSuffix}`, value: summary?.questions ?? s.questions.length, icon: FileText },
    { label: `Published exams${demoSuffix}`, value: summary?.publishedExams ?? s.exams.filter((e) => e.status === 'published').length, icon: ClipboardList },
    { label: `Completed exam attempts${demoSuffix}`, value: attemptsTotal, icon: GraduationCap },
    { label: `Pending written evaluations${demoSuffix}`, value: pendingGrading, icon: Bot },
    { label: `Questions awaiting approval${demoSuffix}`, value: pendingQ, icon: ShieldCheck },
    { label: `Active subscriptions${demoSuffix}`, value: summary ? summary.successfulPayments : isLive ? 0 : demo.payments.filter((p) => p.status === 'successful').length, icon: Wallet },
    { label: isLive ? 'Total revenue (৳)' : 'Total revenue (demo, ৳)', value: `৳${revenue}`, icon: Wallet },
    { label: `AI usage / est. cost${demoSuffix}`, value: `$${aiCost.toFixed(2)}`, icon: Sparkles },
  ]
  const maxAttemptsSubject = Math.max(1, ...s.exams.map((e) => e.attempts))
  const trendItems = summary ? summary.aiUsageByFeature.map((u) => ({ label: u._id, value: u.requests })) : demo.aiUsage.map((u) => ({ label: u.date.slice(5), value: u.requests }))
  const aiItems = summary ? summary.aiUsageByFeature.map((u) => ({ label: u._id, value: Math.round(u.costUsd * 100), display: `$${u.costUsd.toFixed(2)}` })) : demo.aiUsage.map((u) => ({ label: `${u.date.slice(5)} ${u.feature}`, value: Math.round(u.costUsd * 100), display: `$${u.costUsd.toFixed(2)}` }))
  return (
    <div className="space-y-4">
      <PageHeader title="Admin Dashboard" description={isLive ? 'Overview of live platform data from the server.' : 'Overview of the demo dataset. All figures are sample data until Stage D connects real APIs.'} action={<span className="flex flex-wrap gap-2">
        <Link to="/admin/questions/new" className="inline-flex items-center gap-1.5 rounded-lg bg-[#08749D] px-3 py-2 text-[13px] font-semibold text-white"><Plus className="h-4 w-4" /> Add Question</Link>
        <Link to="/admin/exams/new" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-[13px] font-semibold">Create Exam</Link>
        <Link to="/admin/academic?tab=subjects" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-[13px] font-semibold">Add Subject</Link>
        <Link to="/admin/ai/generate" className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-[13px] font-semibold text-white"><Sparkles className="h-4 w-4" /> Generate with AI (demo)</Link>
        <Link to="/admin/ai/grading" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-[13px] font-semibold">Review Written Answers</Link>
      </span>} />
      {apiError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-[12px] leading-5 text-rose-800">{apiError}</p>}
      {isLive ? <p role="note" className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-[12px] leading-5 text-sky-900"><strong>Live data</strong> — connected to the server. Figures below come from the backend APIs.</p> : !realAdmin ? <DemoNotice /> : null}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <c.icon className="h-5 w-5 text-[#08749D]" />
            <p className="mt-2 text-[20px] font-bold text-slate-900">{c.value}</p>
            <p className="text-[11px] leading-4 text-slate-500">{c.label}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={`Student registration trend${demoSuffix}`}>
          <BarList items={trendItems} />
          {!isLive && <p className="mt-2 text-[11px] text-slate-400">Demo series derived from the mock AI-usage dates — replace with real registration counts in Stage D.</p>}
        </Card>
        <Card title={`Exam activity by subject${demoSuffix}`}>
          <BarList max={maxAttemptsSubject} items={s.exams.map((e) => ({ label: s.subjects.find((x) => x.id === e.subjectId)?.nameBn ?? e.subjectId, value: e.attempts }))} />
        </Card>
        <Card title={`Recent student registrations${demoSuffix}`} action={<Link className="text-[12px] font-semibold text-sky-700" to="/admin/users">View all</Link>}>
          <ul className="divide-y divide-slate-100">{s.users.slice(0, 5).map((u) => <li key={u.id} className="flex items-center justify-between py-2 text-[13px]"><span className="font-medium">{u.name} <span className="text-slate-400">· {u.className}</span></span><Badge tone={statusTone(u.status)}>{u.status}</Badge></li>)}</ul>
        </Card>
        <Card title={`Recent exam attempts${demoSuffix}`}>
          <ul className="divide-y divide-slate-100">{s.exams.map((e) => <li key={e.id} className="flex items-center justify-between py-2 text-[13px]"><span>{e.title}</span><Badge tone="slate">{e.attempts} attempts</Badge></li>)}</ul>
        </Card>
        <Card title={`Pending AI evaluations${demoSuffix}`} action={<Link className="text-[12px] font-semibold text-sky-700" to="/admin/ai/grading">Open queue</Link>}>
          <ul className="divide-y divide-slate-100">{s.gradings.filter((g) => g.status !== 'completed').map((g) => <li key={g.id} className="flex items-center justify-between py-2 text-[13px]"><span>{g.studentName} — {g.subjectName}</span><Badge tone={statusTone(g.status)}>{g.status}</Badge></li>)}</ul>
        </Card>
        <Card title={`Questions awaiting approval${demoSuffix}`} action={<Link className="text-[12px] font-semibold text-sky-700" to="/admin/ai/approval">Review</Link>}>
          {pendingQ === 0 ? <p className="text-[13px] text-slate-400">No pending questions.</p> : <ul className="divide-y divide-slate-100">{s.questions.filter((q) => q.status === 'pending').map((q) => <li key={q.id} className="py-2 text-[13px]"><span className="line-clamp-2">{q.text}</span></li>)}</ul>}
        </Card>
        <Card title={`Recent complaints${demoSuffix}`} action={<Link className="text-[12px] font-semibold text-sky-700" to="/admin/complaints">Open complaints</Link>}>
          <ul className="divide-y divide-slate-100">{s.complaints.slice(0, 4).map((c) => <li key={c.id} className="flex items-center justify-between py-2 text-[13px]"><span>{c.studentName} — {c.examTitle}</span><Badge tone={statusTone(c.status)}>{c.status}</Badge></li>)}</ul>
        </Card>
        <Card title={isLive ? 'AI usage & cost summary' : 'AI usage & cost summary (demo — Claude NOT connected)'} action={<Link className="text-[12px] font-semibold text-sky-700" to="/admin/ai/usage">Details</Link>}>
          <BarList items={aiItems} />
        </Card>
      </div>
    </div>
  )
}
