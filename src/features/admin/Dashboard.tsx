import { Link } from 'react-router-dom'
import { Bot, ClipboardList, FileText, GraduationCap, Plus, ShieldCheck, Sparkles, Users, Wallet } from 'lucide-react'
import { useAdminState } from '../../services/adminDemoService'
import { Badge, BarList, Card, DemoNotice, PageHeader, statusTone } from '../../components/admin/AdminUi'

export default function AdminDashboard() {
  const s = useAdminState()
  const pendingQ = s.questions.filter((q) => q.status === 'pending').length
  const pendingGrading = s.gradings.filter((g) => ['needs_review', 'failed', 'queued'].includes(g.status)).length
  const aiCost = s.aiUsage.reduce((a, u) => a + u.costUsd, 0)
  const revenue = s.payments.filter((p) => p.status === 'successful').reduce((a, p) => a + p.amountBdt, 0)
  const activeStudents = s.users.filter((u) => u.role === 'student' && u.status === 'active').length
  const cards = [
    { label: 'Total registered students (demo)', value: s.users.filter((u) => u.role === 'student').length, icon: Users },
    { label: 'Active students (demo)', value: activeStudents, icon: Users },
    { label: 'Total questions (demo)', value: s.questions.length, icon: FileText },
    { label: 'Published exams (demo)', value: s.exams.filter((e) => e.status === 'published').length, icon: ClipboardList },
    { label: 'Completed exam attempts (demo)', value: s.exams.reduce((a, e) => a + e.attempts, 0), icon: GraduationCap },
    { label: 'Pending written evaluations (demo)', value: pendingGrading, icon: Bot },
    { label: 'Questions awaiting approval (demo)', value: pendingQ, icon: ShieldCheck },
    { label: 'Active subscriptions (demo)', value: s.payments.filter((p) => p.status === 'successful').length, icon: Wallet },
    { label: 'Total revenue (demo, ৳)', value: `৳${revenue}`, icon: Wallet },
    { label: 'AI usage / est. cost (demo)', value: `$${aiCost.toFixed(2)}`, icon: Sparkles },
  ]
  const maxAttemptsSubject = Math.max(1, ...s.exams.map((e) => e.attempts))
  return (
    <div className="space-y-4">
      <PageHeader title="Admin Dashboard" description="Overview of the demo dataset. All figures are sample data until Stage D connects real APIs." action={<span className="flex flex-wrap gap-2">
        <Link to="/admin/questions/new" className="inline-flex items-center gap-1.5 rounded-lg bg-[#08749D] px-3 py-2 text-[13px] font-semibold text-white"><Plus className="h-4 w-4" /> Add Question</Link>
        <Link to="/admin/exams/new" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-[13px] font-semibold">Create Exam</Link>
        <Link to="/admin/academic?tab=subjects" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-[13px] font-semibold">Add Subject</Link>
        <Link to="/admin/ai/generate" className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-[13px] font-semibold text-white"><Sparkles className="h-4 w-4" /> Generate with AI (demo)</Link>
        <Link to="/admin/ai/grading" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-[13px] font-semibold">Review Written Answers</Link>
      </span>} />
      <DemoNotice />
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
        <Card title="Student registration trend (demo)">
          <BarList items={s.aiUsage.map((u) => ({ label: u.date.slice(5), value: u.requests }))} />
          <p className="mt-2 text-[11px] text-slate-400">Demo series derived from the mock AI-usage dates — replace with real registration counts in Stage D.</p>
        </Card>
        <Card title="Exam activity by subject (demo)">
          <BarList max={maxAttemptsSubject} items={s.exams.map((e) => ({ label: s.subjects.find((x) => x.id === e.subjectId)?.nameBn ?? e.subjectId, value: e.attempts }))} />
        </Card>
        <Card title="Recent student registrations (demo)" action={<Link className="text-[12px] font-semibold text-sky-700" to="/admin/users">View all</Link>}>
          <ul className="divide-y divide-slate-100">{s.users.slice(0, 5).map((u) => <li key={u.id} className="flex items-center justify-between py-2 text-[13px]"><span className="font-medium">{u.name} <span className="text-slate-400">· {u.className}</span></span><Badge tone={statusTone(u.status)}>{u.status}</Badge></li>)}</ul>
        </Card>
        <Card title="Recent exam attempts (demo)">
          <ul className="divide-y divide-slate-100">{s.exams.map((e) => <li key={e.id} className="flex items-center justify-between py-2 text-[13px]"><span>{e.title}</span><Badge tone="slate">{e.attempts} attempts</Badge></li>)}</ul>
        </Card>
        <Card title="Pending AI evaluations (demo)" action={<Link className="text-[12px] font-semibold text-sky-700" to="/admin/ai/grading">Open queue</Link>}>
          <ul className="divide-y divide-slate-100">{s.gradings.filter((g) => g.status !== 'completed').map((g) => <li key={g.id} className="flex items-center justify-between py-2 text-[13px]"><span>{g.studentName} — {g.subjectName}</span><Badge tone={statusTone(g.status)}>{g.status}</Badge></li>)}</ul>
        </Card>
        <Card title="Questions awaiting approval (demo)" action={<Link className="text-[12px] font-semibold text-sky-700" to="/admin/ai/approval">Review</Link>}>
          {pendingQ === 0 ? <p className="text-[13px] text-slate-400">No pending questions.</p> : <ul className="divide-y divide-slate-100">{s.questions.filter((q) => q.status === 'pending').map((q) => <li key={q.id} className="py-2 text-[13px]"><span className="line-clamp-2">{q.text}</span></li>)}</ul>}
        </Card>
        <Card title="Recent complaints (demo)" action={<Link className="text-[12px] font-semibold text-sky-700" to="/admin/complaints">Open complaints</Link>}>
          <ul className="divide-y divide-slate-100">{s.complaints.slice(0, 4).map((c) => <li key={c.id} className="flex items-center justify-between py-2 text-[13px]"><span>{c.studentName} — {c.examTitle}</span><Badge tone={statusTone(c.status)}>{c.status}</Badge></li>)}</ul>
        </Card>
        <Card title="AI usage & cost summary (demo — Claude NOT connected)" action={<Link className="text-[12px] font-semibold text-sky-700" to="/admin/ai/usage">Details</Link>}>
          <BarList items={s.aiUsage.map((u) => ({ label: `${u.date.slice(5)} ${u.feature}`, value: Math.round(u.costUsd * 100), display: `$${u.costUsd.toFixed(2)}` }))} />
        </Card>
      </div>
    </div>
  )
}
