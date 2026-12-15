import { useCallback, useEffect, useMemo, useState } from 'react'
import { Download, RotateCcw } from 'lucide-react'
import { resetDemoData, useAdminState } from '../../services/adminDemoService'
import { loadAiUsage, loadAudit, loadReportsSummary, useRealAdmin, type ReportsSummary } from './adminData'
import type { AiUsageDay } from '../../types/admin'
import { Badge, BarList, btnDanger, btnSecondary, Card, DemoNotice, downloadCsv, EmptyRow, PageHeader, Pagination, SearchBox, Select, usePaged } from '../../components/admin/AdminUi'

export function ReportsPage() {
  const { token, realAdmin } = useRealAdmin()
  const demo = useAdminState()
  const [summary, setSummary] = useState<ReportsSummary | null>(null)
  const [apiSlice, setApiSlice] = useState<{ aiUsage: AiUsageDay[] } | null>(null)
  const [apiError, setApiError] = useState('')
  const load = useCallback(async () => {
    if (!realAdmin || !token) { setSummary(null); setApiSlice(null); return }
    try {
      const [summaryRes, usageRes] = await Promise.all([loadReportsSummary(token), loadAiUsage(token)])
      setSummary(summaryRes); setApiSlice(usageRes); setApiError('')
    } catch (e) { setApiError(e instanceof Error ? e.message : 'Request failed') }
  }, [token, realAdmin])
  useEffect(() => { void load() }, [load])
  const s = realAdmin && apiSlice ? { ...demo, ...apiSlice } : demo
  const isLive = realAdmin && summary !== null
  const successfulDemo = demo.payments.filter((p) => p.status === 'successful')
  const revenueDemo = successfulDemo.reduce((a, p) => a + p.amountBdt, 0)
  const revenue = isLive ? summary.revenueBdt : revenueDemo
  const successfulCount = isLive ? summary.successfulPayments : successfulDemo.length
  const aiRequests = isLive ? summary.aiUsageByFeature.reduce((a, f) => a + f.requests, 0) : s.aiUsage.reduce((a, u) => a + u.requests, 0)
  const aiCost = isLive ? summary.aiUsageByFeature.reduce((a, f) => a + f.costUsd, 0) : s.aiUsage.reduce((a, u) => a + u.costUsd, 0)
  const exportReport = () => {
    if (realAdmin && summary) {
      downloadCsv('prostuti-admin-report.csv', [
        ['PROSTUTI Admin Report'],
        ['Metric', 'Value'],
        ['Registered students', String(summary.students)],
        ['Questions', String(summary.questions)],
        ['Published exams', String(summary.publishedExams)],
        ['Pending gradings', String(summary.pendingGradings)],
        ['Revenue (successful payments, BDT)', String(summary.revenueBdt)],
        ['Successful payments', String(summary.successfulPayments)],
        ['AI requests', String(aiRequests)],
        ['AI estimated cost USD', aiCost.toFixed(2)],
      ])
      return
    }
    downloadCsv('prostuti-admin-report-DEMO.csv', [
      ['PROSTUTI Admin Report — DEMO DATA (not real)'],
      ['Metric', 'Value (demo)'],
      ['Registered students', String(demo.users.filter((u) => u.role === 'student').length)],
      ['Exam attempts (demo)', String(demo.exams.reduce((a, e) => a + e.attempts, 0))],
      ['Published exams', String(demo.exams.filter((e) => e.status === 'published').length)],
      ['Revenue (successful demo payments, BDT)', String(revenueDemo)],
      ['AI requests (demo)', String(demo.aiUsage.reduce((a, u) => a + u.requests, 0))],
      ['AI estimated cost USD (demo)', demo.aiUsage.reduce((a, u) => a + u.costUsd, 0).toFixed(2)],
      ['Active subscriptions (demo payments successful)', String(successfulDemo.length)],
    ])
  }
  const exportUsers = () => downloadCsv('prostuti-users-DEMO.csv', [['name (demo)', 'email (demo)', 'role', 'status', 'registered'], ...s.users.map((u) => [u.name, u.email, u.role, u.status, u.registeredAt.slice(0, 10)])])
  return (
    <div className="space-y-4">
      <PageHeader title="Reports & Analytics" description={isLive ? 'Live summaries from the backend. CSV export reflects real summary values.' : 'Demo-derived summaries. CSV export is clearly labelled DEMO and generated from the mock dataset only.'} action={<span className="flex gap-2"><button type="button" onClick={exportReport} className={btnSecondary}><Download className="h-4 w-4" /> {isLive ? 'Export report CSV' : 'Export report CSV (demo)'}</button><button type="button" onClick={exportUsers} className={btnSecondary}>Export users CSV (demo)</button></span>} />
      {realAdmin ? <p className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">Live data — showing real backend records.</p> : <DemoNotice />}
      {apiError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-700">{apiError}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title={isLive ? 'Overview counts (live)' : 'Student registration (demo users by date)'}>{isLive ? <BarList items={[{ label: 'Students', value: summary.students }, { label: 'Questions', value: summary.questions }, { label: 'Published exams', value: summary.publishedExams }]} /> : <BarList items={demo.users.map((u) => ({ label: u.registeredAt.slice(5, 10), value: 1 }))} />}</Card>
        <Card title={isLive ? 'Exams & grading queue (live)' : 'Exam participation (demo attempts)'}>{isLive ? <BarList items={[{ label: 'Published exams', value: summary.publishedExams }, { label: 'Pending gradings', value: summary.pendingGradings }]} /> : <BarList items={demo.exams.map((e) => ({ label: e.title.slice(0, 28), value: e.attempts }))} />}</Card>
        <Card title={isLive ? 'Subject / chapter performance' : 'Subject / chapter performance (demo placeholder)'}>{isLive ? <><p className="text-[13px] leading-6 text-slate-600">Per-subject and per-chapter average scores are not included in the summary endpoint yet. Headline counts: {summary.students} student(s), {summary.questions} question(s).</p><BarList items={[{ label: 'Students', value: summary.students }, { label: 'Questions', value: summary.questions }, { label: 'Published exams', value: summary.publishedExams }]} /></> : <><p className="text-[13px] leading-6 text-slate-600">Per-subject and per-chapter average scores are computed from exam attempts in Stage D. Demo subjects present: {demo.subjects.map((x) => x.nameBn).join(', ')}.</p><BarList items={demo.subjects.map((x, i) => ({ label: x.nameBn, value: 60 + i * 8, display: `${60 + i * 8}% (demo)` }))} /></>}</Card>
        <Card title={isLive ? 'AI grading activity & cost' : 'AI grading activity & cost (demo)'}><BarList items={s.aiUsage.filter((u) => u.feature === 'grading').map((u) => ({ label: u.date.slice(5), value: u.requests }))} /></Card>
        <Card title={isLive ? 'Subscription status' : 'Subscription status (demo)'}>{isLive ? <ul className="space-y-2 text-[13px]"><li className="flex justify-between rounded-lg bg-slate-50 px-3 py-2"><span className="font-medium">Revenue (successful payments)</span><span>৳{summary.revenueBdt}</span></li><li className="flex justify-between rounded-lg bg-slate-50 px-3 py-2"><span className="font-medium">Successful payments</span><span>{summary.successfulPayments}</span></li></ul> : <ul className="space-y-2 text-[13px]">{demo.plans.map((p) => <li key={p.id} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2"><span className="font-medium">{p.name}</span><span>{successfulDemo.filter((x) => x.planName === p.name).length} successful payment(s) · ৳{p.priceBdt}</span></li>)}</ul>}</Card>
        <Card title={isLive ? 'Revenue' : 'Revenue (demo)'}><p className="text-[22px] font-bold">৳{revenue}</p><p className="text-[12px] text-slate-400">{isLive ? `Sum of successful payments · ${successfulCount} successful payment(s).` : 'Sum of demo “successful” payments only — not real revenue.'}</p></Card>
      </div>
    </div>
  )
}

export function AuditLogsPage() {
  const { token, realAdmin } = useRealAdmin()
  const demo = useAdminState()
  const [apiSlice, setApiSlice] = useState<Awaited<ReturnType<typeof loadAudit>> | null>(null)
  const [apiError, setApiError] = useState('')
  const load = useCallback(async () => {
    if (!realAdmin || !token) { setApiSlice(null); return }
    try { setApiSlice(await loadAudit(token)); setApiError('') } catch (e) { setApiError(e instanceof Error ? e.message : 'Request failed') }
  }, [token, realAdmin])
  useEffect(() => { void load() }, [load])
  const s = realAdmin && apiSlice ? { ...demo, ...apiSlice } : demo
  const [query, setQuery] = useState(''); const [actionF, setActionF] = useState('all')
  const actions = [...new Set(s.audit.map((a) => a.action))]
  const filtered = useMemo(() => s.audit.filter((a) => (!query || a.actor.toLowerCase().includes(query.toLowerCase()) || a.target.toLowerCase().includes(query.toLowerCase()) || a.action.toLowerCase().includes(query.toLowerCase())) && (actionF === 'all' || a.action === actionF)), [s, query, actionF])
  const paged = usePaged(filtered, 10)
  return (
    <div className="space-y-4">
      <PageHeader title="Audit Logs" description={realAdmin ? 'Real audit trail from the backend, with previous/new values where recorded.' : 'Demo audit trail. Every demo mutation in this panel appends an entry; Stage C writes real audit records with previous/new values.'} />
      {realAdmin ? <p className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">Live data — showing real backend records.</p> : <DemoNotice />}
      {apiError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-700">{apiError}</p>}
      <Card>
        <div className="mb-3 flex flex-wrap gap-2"><SearchBox value={query} onChange={setQuery} placeholder="Search actor / action / target…" />
          <div className="w-56"><Select label="Action filter" value={actionF} onChange={setActionF}><option value="all">All actions</option>{actions.map((a) => <option key={a}>{a}</option>)}</Select></div></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-[13px]">
          <thead><tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">{['When', 'Actor', 'Action', 'Target', 'Previous → New'].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
          <tbody>{paged.slice.length === 0 && <EmptyRow colSpan={5} text="No audit entries match." />}
            {paged.slice.map((a) => <tr key={a.id} className="border-b border-slate-100"><td className="whitespace-nowrap py-2.5 pr-3 text-slate-500">{a.at.slice(0, 16).replace('T', ' ')}</td><td className="py-2.5 pr-3 font-medium">{a.actor}</td><td className="py-2.5 pr-3">{a.action}</td><td className="py-2.5 pr-3">{a.target}</td><td className="py-2.5 text-[12px] text-slate-400">{a.previousValue ?? '—'} → {a.newValue ?? '— (demo)'}</td></tr>)}</tbody></table></div>
        <Pagination page={paged.page} totalPages={paged.totalPages} onPage={paged.setPage} />
      </Card>
    </div>
  )
}

export function AdminSettingsPage() {
  const { realAdmin } = useRealAdmin()
  const s = useAdminState(); const [notice, setNotice] = useState('')
  return (
    <div className="space-y-4">
      <PageHeader title="Admin Settings" description="Demo-mode controls and Stage C configuration checklist. No secrets are stored in the frontend." />
      {realAdmin ? <p className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">Live data — you are signed in with a real admin session; demo-store controls are unavailable.</p> : <DemoNotice />}
      {notice && <p role="status" className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">{notice}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Temporary demo login">
          <div className="space-y-2 text-[13px] leading-6 text-slate-600">
            <p><Badge tone="amber">VITE_ENABLE_ADMIN_DEMO_LOGIN</Badge> current build value: <strong>{(import.meta.env.VITE_ENABLE_ADMIN_DEMO_LOGIN as string | undefined) ?? '(unset)'}</strong></p>
            <p>Enabled in <code>.env.development</code> (local dev) and disabled (<code>false</code>) in <code>.env.production</code>. The demo button sets only a session flag — no JWT, account, or API call. Remove/disable it before production; real admin access uses the backend Bearer + DB role check.</p>
            {realAdmin ? <p className="rounded-lg bg-sky-50 px-3 py-2 text-sky-900">Reset demo data is unavailable in live admin mode — the demo store is not used; data comes from the backend.</p> : <button type="button" onClick={() => { resetDemoData(); setNotice('Demo dataset reset to seed values (this browser session only).') }} className={btnDanger}><RotateCcw className="h-4 w-4" /> Reset demo data</button>}
          </div>
        </Card>
        <Card title="Stage C configuration checklist (backend env only)">
          <ul className="list-disc space-y-1.5 pl-5 text-[13px] leading-6 text-slate-600">
            <li>AI provider keys — free-tier keys are acceptable (e.g. <code>GEMINI_API_KEY</code> or <code>ANTHROPIC_API_KEY</code>) + model name, selected via <code>AI_PROVIDER</code> — backend env only, never in the frontend bundle.</li>
            <li>Private file storage provider + signed-URL policy for answer images/resources.</li>
            <li>Payment provider credentials (not yet approved — no gateway integration).</li>
            <li>Secure admin provisioning (script/manual DB update) — no public admin registration.</li>
            <li>AI rate limits, per-feature usage caps and cost alerts.</li>
          </ul>
        </Card>
        <Card title="Demo dataset summary">
          <div className="grid grid-cols-3 gap-2 text-center text-[13px]">
            {[['Classes', s.classes.length], ['Questions', s.questions.length], ['Exams', s.exams.length], ['Gradings', s.gradings.length], ['Users', s.users.length], ['Audit entries', s.audit.length]].map(([k, v]) => (
              <div key={String(k)} className="rounded-xl bg-slate-50 p-3"><p className="text-[18px] font-bold">{v}</p><p className="text-[11px] text-slate-500">{k} (demo)</p></div>
            ))}
          </div>
        </Card>
        <Card title="About this panel">
          <p className="text-[13px] leading-6 text-slate-600">Frontend-first Stage B implementation. All admin pages operate on the centralized mock repository (<code>src/services/adminDemoService.ts</code>) so Stage D can swap each module to real APIs without rewriting components. See <code>docs/ADMIN_FRONTEND_HANDOFF.md</code>.</p>
        </Card>
      </div>
    </div>
  )
}

export function AdminPlaceholderNote() { return <DemoNotice /> }
