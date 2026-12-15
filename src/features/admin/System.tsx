import { useMemo, useState } from 'react'
import { Download, RotateCcw } from 'lucide-react'
import { resetDemoData, useAdminState } from '../../services/adminDemoService'
import { Badge, BarList, btnDanger, btnSecondary, Card, DemoNotice, downloadCsv, EmptyRow, PageHeader, Pagination, SearchBox, Select, usePaged } from '../../components/admin/AdminUi'

export function ReportsPage() {
  const s = useAdminState()
  const successful = s.payments.filter((p) => p.status === 'successful')
  const revenue = successful.reduce((a, p) => a + p.amountBdt, 0)
  const exportReport = () => downloadCsv('prostuti-admin-report-DEMO.csv', [
    ['PROSTUTI Admin Report — DEMO DATA (not real)'],
    ['Metric', 'Value (demo)'],
    ['Registered students', String(s.users.filter((u) => u.role === 'student').length)],
    ['Exam attempts (demo)', String(s.exams.reduce((a, e) => a + e.attempts, 0))],
    ['Published exams', String(s.exams.filter((e) => e.status === 'published').length)],
    ['Revenue (successful demo payments, BDT)', String(revenue)],
    ['AI requests (demo)', String(s.aiUsage.reduce((a, u) => a + u.requests, 0))],
    ['AI estimated cost USD (demo)', s.aiUsage.reduce((a, u) => a + u.costUsd, 0).toFixed(2)],
    ['Active subscriptions (demo payments successful)', String(successful.length)],
  ])
  const exportUsers = () => downloadCsv('prostuti-users-DEMO.csv', [['name (demo)', 'email (demo)', 'role', 'status', 'registered'], ...s.users.map((u) => [u.name, u.email, u.role, u.status, u.registeredAt.slice(0, 10)])])
  return (
    <div className="space-y-4">
      <PageHeader title="Reports & Analytics" description="Demo-derived summaries. CSV export is clearly labelled DEMO and generated from the mock dataset only." action={<span className="flex gap-2"><button type="button" onClick={exportReport} className={btnSecondary}><Download className="h-4 w-4" /> Export report CSV (demo)</button><button type="button" onClick={exportUsers} className={btnSecondary}>Export users CSV (demo)</button></span>} />
      <DemoNotice />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Student registration (demo users by date)"><BarList items={s.users.map((u) => ({ label: u.registeredAt.slice(5, 10), value: 1 }))} /></Card>
        <Card title="Exam participation (demo attempts)"><BarList items={s.exams.map((e) => ({ label: e.title.slice(0, 28), value: e.attempts }))} /></Card>
        <Card title="Subject / chapter performance (demo placeholder)"><p className="text-[13px] leading-6 text-slate-600">Per-subject and per-chapter average scores are computed from exam attempts in Stage D. Demo subjects present: {s.subjects.map((x) => x.nameBn).join(', ')}.</p><BarList items={s.subjects.map((x, i) => ({ label: x.nameBn, value: 60 + i * 8, display: `${60 + i * 8}% (demo)` }))} /></Card>
        <Card title="AI grading activity & cost (demo)"><BarList items={s.aiUsage.filter((u) => u.feature === 'grading').map((u) => ({ label: u.date.slice(5), value: u.requests }))} /></Card>
        <Card title="Subscription status (demo)"><ul className="space-y-2 text-[13px]">{s.plans.map((p) => <li key={p.id} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2"><span className="font-medium">{p.name}</span><span>{successful.filter((x) => x.planName === p.name).length} successful payment(s) · ৳{p.priceBdt}</span></li>)}</ul></Card>
        <Card title="Revenue (demo)"><p className="text-[22px] font-bold">৳{revenue}</p><p className="text-[12px] text-slate-400">Sum of demo “successful” payments only — not real revenue.</p></Card>
      </div>
    </div>
  )
}

export function AuditLogsPage() {
  const s = useAdminState(); const [query, setQuery] = useState(''); const [actionF, setActionF] = useState('all')
  const actions = [...new Set(s.audit.map((a) => a.action))]
  const filtered = useMemo(() => s.audit.filter((a) => (!query || a.actor.toLowerCase().includes(query.toLowerCase()) || a.target.toLowerCase().includes(query.toLowerCase()) || a.action.toLowerCase().includes(query.toLowerCase())) && (actionF === 'all' || a.action === actionF)), [s, query, actionF])
  const paged = usePaged(filtered, 10)
  return (
    <div className="space-y-4">
      <PageHeader title="Audit Logs" description="Demo audit trail. Every demo mutation in this panel appends an entry; Stage C writes real audit records with previous/new values." />
      <DemoNotice />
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
  const s = useAdminState(); const [notice, setNotice] = useState('')
  return (
    <div className="space-y-4">
      <PageHeader title="Admin Settings" description="Demo-mode controls and Stage C configuration checklist. No secrets are stored in the frontend." />
      <DemoNotice />
      {notice && <p role="status" className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">{notice}</p>}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Temporary demo login">
          <div className="space-y-2 text-[13px] leading-6 text-slate-600">
            <p><Badge tone="amber">VITE_ENABLE_ADMIN_DEMO_LOGIN</Badge> current build value: <strong>{(import.meta.env.VITE_ENABLE_ADMIN_DEMO_LOGIN as string | undefined) ?? '(unset)'}</strong></p>
            <p>Enabled in <code>.env.development</code> (local dev) and disabled (<code>false</code>) in <code>.env.production</code>. The demo button sets only a session flag — no JWT, account, or API call. Remove/disable it before production; real admin access uses the backend Bearer + DB role check.</p>
            <button type="button" onClick={() => { resetDemoData(); setNotice('Demo dataset reset to seed values (this browser session only).') }} className={btnDanger}><RotateCcw className="h-4 w-4" /> Reset demo data</button>
          </div>
        </Card>
        <Card title="Stage C configuration checklist (backend env only)">
          <ul className="list-disc space-y-1.5 pl-5 text-[13px] leading-6 text-slate-600">
            <li><code>ANTHROPIC_API_KEY</code> + model name — backend env only, never in the frontend bundle.</li>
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
