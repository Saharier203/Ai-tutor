import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Pencil, Plus } from 'lucide-react'
import { mutate, uid, useAdminState } from '../../services/adminDemoService'
import { adminCoreApi } from '../../services/adminApi'
import { apiRequest } from '../../services/apiClient'
import { loadPayments, loadPlans, useRealAdmin } from './adminData'
import { Badge, btnPrimary, btnSecondary, btnSmall, Card, DemoNotice, EmptyRow, Field, inputCls, Modal, PageHeader, Pagination, SearchBox, Select, statusTone, usePaged } from '../../components/admin/AdminUi'

export function SubscriptionsPage() {
  const { token, realAdmin } = useRealAdmin()
  const demo = useAdminState()
  const [apiSlice, setApiSlice] = useState<Awaited<ReturnType<typeof loadPlans>> | null>(null)
  const [apiError, setApiError] = useState('')
  const load = useCallback(async () => {
    if (!realAdmin || !token) { setApiSlice(null); return }
    try { setApiSlice(await loadPlans(token)); setApiError('') } catch (e) { setApiError(e instanceof Error ? e.message : 'Request failed') }
  }, [token, realAdmin])
  useEffect(() => { void load() }, [load])
  const s = realAdmin && apiSlice ? { ...demo, ...apiSlice } : demo
  const [modal, setModal] = useState<null | 'new' | string>(null); const [notice, setNotice] = useState('')
  const [form, setForm] = useState({ name: '', priceBdt: '0', mcqPerDay: '3', writtenPerMonth: '2', durationDays: '30' }); const [err, setErr] = useState('')
  function openNew() { setForm({ name: '', priceBdt: '0', mcqPerDay: '3', writtenPerMonth: '2', durationDays: '30' }); setErr(''); setModal('new') }
  function openEdit(id: string) { const p = s.plans.find((x) => x.id === id); if (!p) return; setForm({ name: p.name, priceBdt: String(p.priceBdt), mcqPerDay: String(p.mcqPerDay), writtenPerMonth: String(p.writtenPerMonth), durationDays: String(p.durationDays) }); setErr(''); setModal(id) }
  async function togglePlan(id: string, isActive: boolean) {
    if (realAdmin && token) {
      try { await apiRequest(`/admin/plans/${id}`, { token, method: 'PATCH', body: { isActive } }); await load() } catch (e) { setApiError(e instanceof Error ? e.message : 'Request failed') }
      return
    }
    mutate('Plan toggled (demo)', (d) => { const r = d.plans.find((x) => x.id === id); if (r) r.isActive = !r.isActive })
  }
  async function save(e: FormEvent) {
    e.preventDefault(); if (!form.name.trim()) { setErr('Plan name is required.'); return }
    const payload = { name: form.name.trim(), priceBdt: Number(form.priceBdt || 0), mcqPerDay: Number(form.mcqPerDay || 0), writtenPerMonth: Number(form.writtenPerMonth || 0), durationDays: Number(form.durationDays || 30) }
    if (realAdmin && token) {
      try {
        if (modal === 'new') await adminCoreApi.createPlan(token, payload)
        else if (modal) await apiRequest(`/admin/plans/${modal}`, { token, method: 'PATCH', body: payload })
        await load(); setModal(null); setNotice('Plan saved.')
      } catch (err2) { setErr(err2 instanceof Error ? err2.message : 'Request failed') }
      return
    }
    mutate('Subscription plan saved (demo)', (d) => {
      if (modal === 'new') d.plans.push({ id: uid('plan'), ...payload, isActive: true })
      else { const r = d.plans.find((x) => x.id === modal); if (r) Object.assign(r, payload) }
    }); setModal(null); setNotice('Demo: plan saved. Prices/limits here are PROPOSED values, not confirmed final pricing.')
  }
  return (
    <div className="space-y-4">
      <PageHeader title="Subscription Plans" description="Proposed initial plans (configurable): Free ৳0 · Basic ৳149/mo · Premium ৳299/mo. Treat as proposal, not final pricing." action={<button type="button" onClick={openNew} className={btnPrimary}><Plus className="h-4 w-4" /> Create Plan</button>} />
      {realAdmin ? <p className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">Live data — showing real backend records.</p> : <DemoNotice />}
      {apiError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-700">{apiError}</p>}
      {notice && <p role="status" className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">{notice}</p>}
      <div className="grid gap-4 md:grid-cols-3">{s.plans.map((p) => (
        <Card key={p.id} title={p.name} action={<Badge tone={p.isActive ? 'green' : 'red'}>{p.isActive ? 'active' : 'inactive'}</Badge>}>
          <p className="text-[22px] font-bold text-slate-900">৳{p.priceBdt}<span className="text-[12px] font-medium text-slate-400"> / {p.durationDays} days</span></p>
          <ul className="mt-2 space-y-1 text-[13px] text-slate-600"><li>MCQ limit: {p.mcqPerDay >= 999 ? 'Unlimited (demo)' : `${p.mcqPerDay}/day`}</li><li>Written grading credits: {p.writtenPerMonth}/month</li></ul>
          <div className="mt-3 flex gap-2"><button type="button" onClick={() => openEdit(p.id)} className={btnSmall}><Pencil className="h-3.5 w-3.5" /> Edit</button>
            <button type="button" onClick={() => void togglePlan(p.id, !p.isActive)} className={btnSmall}>{p.isActive ? 'Deactivate' : 'Activate'}</button></div>
        </Card>
      ))}</div>
      <Modal open={modal !== null} title={modal === 'new' ? (realAdmin ? 'Create plan' : 'Create plan (demo)') : (realAdmin ? 'Edit plan' : 'Edit plan (demo)')} onClose={() => setModal(null)}>
        <form onSubmit={save} className="space-y-3" noValidate>
          {err && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-700">{err}</p>}
          <Field label="Plan name *"><input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Price (৳)"><input type="number" min="0" className={inputCls} value={form.priceBdt} onChange={(e) => setForm({ ...form, priceBdt: e.target.value })} /></Field>
            <Field label="Duration (days)"><input type="number" min="1" className={inputCls} value={form.durationDays} onChange={(e) => setForm({ ...form, durationDays: e.target.value })} /></Field>
            <Field label="MCQ limit / day"><input type="number" min="0" className={inputCls} value={form.mcqPerDay} onChange={(e) => setForm({ ...form, mcqPerDay: e.target.value })} /></Field>
            <Field label="Written credits / month"><input type="number" min="0" className={inputCls} value={form.writtenPerMonth} onChange={(e) => setForm({ ...form, writtenPerMonth: e.target.value })} /></Field>
          </div>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setModal(null)} className={btnSecondary}>বাতিল</button><button type="submit" className={btnPrimary}>{realAdmin ? 'Save plan' : 'Save plan (demo)'}</button></div>
        </form>
      </Modal>
    </div>
  )
}

export function PaymentsPage() {
  const { token, realAdmin } = useRealAdmin()
  const demo = useAdminState()
  const [apiSlice, setApiSlice] = useState<Awaited<ReturnType<typeof loadPayments>> | null>(null)
  const [apiError, setApiError] = useState('')
  const load = useCallback(async () => {
    if (!realAdmin || !token) { setApiSlice(null); return }
    try { setApiSlice(await loadPayments(token)); setApiError('') } catch (e) { setApiError(e instanceof Error ? e.message : 'Request failed') }
  }, [token, realAdmin])
  useEffect(() => { void load() }, [load])
  const s = realAdmin && apiSlice ? { ...demo, ...apiSlice } : demo
  const [query, setQuery] = useState(''); const [statusF, setStatusF] = useState('all'); const [detailId, setDetailId] = useState<string | null>(null); const [notice, setNotice] = useState('')
  const filtered = useMemo(() => s.payments.filter((p) => (!query || p.studentName.toLowerCase().includes(query.toLowerCase()) || p.transactionRef.toLowerCase().includes(query.toLowerCase())) && (statusF === 'all' || p.status === statusF)), [s, query, statusF])
  const paged = usePaged(filtered, 8)
  const detail = s.payments.find((p) => p.id === detailId)
  async function markRefunded() {
    if (!detail) return
    if (realAdmin && token) {
      try { await adminCoreApi.refundReview(token, detail.id); await load(); setNotice('Payment marked for refund review.'); setDetailId(null) } catch (e) { setApiError(e instanceof Error ? e.message : 'Request failed') }
      return
    }
    mutate('Payment marked refunded (demo review)', (d) => { const r = d.payments.find((x) => x.id === detail.id); if (r) r.status = 'refunded' }); setNotice('Demo: marked refunded for REVIEW. No real refund/payment action is performed in this stage.'); setDetailId(null)
  }
  return (
    <div className="space-y-4">
      <PageHeader title="Payments" description="Transaction review only. Payment activation requires server-side provider verification — never simulated here." />
      {realAdmin ? <p className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">Live data — showing real backend records.</p> : <DemoNotice>Do not treat any row as a real payment. No gateway is connected.</DemoNotice>}
      {apiError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-700">{apiError}</p>}
      {notice && <p role="status" className="rounded-lg bg-amber-50 px-3 py-2 text-[13px] text-amber-900">{notice}</p>}
      <Card>
        <div className="mb-3 flex flex-wrap gap-2"><SearchBox value={query} onChange={setQuery} placeholder="Search student / transaction ref…" />
          <div className="w-40"><Select label="Payment status filter" value={statusF} onChange={setStatusF}><option value="all">All statuses</option>{['pending', 'successful', 'failed', 'refunded'].map((x) => <option key={x}>{x}</option>)}</Select></div></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[800px] text-left text-[13px]">
          <thead><tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">{['Student', 'Plan', 'Transaction ref', 'Amount', 'Provider', 'Date', 'Status', 'Action'].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
          <tbody>{paged.slice.length === 0 && <EmptyRow colSpan={8} text="No payments match." />}
            {paged.slice.map((p) => <tr key={p.id} className="border-b border-slate-100"><td className="py-2.5 pr-3 font-semibold">{p.studentName}</td><td className="py-2.5 pr-3">{p.planName}</td><td className="py-2.5 pr-3 font-mono text-[12px]">{p.transactionRef}</td><td className="py-2.5 pr-3">৳{p.amountBdt}</td><td className="py-2.5 pr-3">{p.provider}</td><td className="py-2.5 pr-3">{p.date.slice(0, 10)}</td><td className="py-2.5 pr-3"><Badge tone={statusTone(p.status)}>{p.status}</Badge></td>
              <td className="py-2.5"><button type="button" onClick={() => setDetailId(p.id)} className={btnSmall}>Details</button></td></tr>)}</tbody></table></div>
        <Pagination page={paged.page} totalPages={paged.totalPages} onPage={paged.setPage} />
      </Card>
      <Modal open={detail !== null && detail !== undefined} title={realAdmin ? 'Payment details' : 'Payment details (demo)'} onClose={() => setDetailId(null)}>
        {detail && <div className="space-y-2 text-[13px] leading-6">
          <p><strong>Student:</strong> {detail.studentName} · <strong>Plan:</strong> {detail.planName} (৳{detail.amountBdt})</p>
          <p><strong>Reference:</strong> <span className="font-mono">{detail.transactionRef}</span> · <strong>Provider:</strong> {detail.provider}</p>
          <p><strong>Status:</strong> <Badge tone={statusTone(detail.status)}>{detail.status}</Badge> · <strong>Date:</strong> {detail.date.slice(0, 10)}</p>
          <p className="text-slate-500">Provider verification happens server-side in Stage C. This screen cannot confirm payments or issue refunds.</p>
          {detail.status === 'successful' && <button type="button" onClick={() => void markRefunded()} className="rounded-lg border border-rose-300 px-3 py-2 text-[13px] font-semibold text-rose-700 hover:bg-rose-50">{realAdmin ? 'Mark refunded (review)' : 'Mark refunded (demo review)'}</button>}
        </div>}
      </Modal>
    </div>
  )
}
