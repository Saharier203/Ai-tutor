import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye } from 'lucide-react'
import { mutate, useAdminState } from '../../services/adminDemoService'
import { adminCoreApi } from '../../services/adminApi'
import { loadComplaints, loadUsers, useRealAdmin } from './adminData'
import { Badge, btnPrimary, btnSecondary, btnSmall, Card, DemoNotice, EmptyRow, Field, inputCls, Modal, PageHeader, Pagination, SearchBox, Select, statusTone, usePaged } from '../../components/admin/AdminUi'

export function ComplaintsPage() {
  const { token, realAdmin } = useRealAdmin()
  const demo = useAdminState()
  const [apiSlice, setApiSlice] = useState<Awaited<ReturnType<typeof loadComplaints>> | null>(null)
  const [apiError, setApiError] = useState('')
  const load = useCallback(async () => {
    if (!realAdmin || !token) { setApiSlice(null); return }
    try { setApiSlice(await loadComplaints(token)); setApiError('') } catch (e) { setApiError(e instanceof Error ? e.message : 'Request failed') }
  }, [token, realAdmin])
  useEffect(() => { void load() }, [load])
  const s = realAdmin && apiSlice ? { ...demo, ...apiSlice } : demo
  const [statusF, setStatusF] = useState('all'); const [open, setOpen] = useState<string | null>(null)
  const [marks, setMarks] = useState(''); const [note, setNote] = useState(''); const [notice, setNotice] = useState('')
  const items = s.complaints.filter((c) => statusF === 'all' || c.status === statusF)
  const current = s.complaints.find((c) => c.id === open)
  async function act(status: 'resolved' | 'rejected' | 'closed') {
    if (!current) return
    const corrected = marks === '' ? null : Number(marks)
    if (corrected !== null && (!(corrected >= 0) || corrected > 10)) { setNotice('Enter a valid corrected mark (0–10 in this demo).'); return }
    if (realAdmin && token) {
      try {
        await adminCoreApi.resolveComplaint(token, current.id, { status, correctedMarks: marks === '' ? undefined : Number(marks), reviewerNote: note || undefined })
        await load()
        setNotice(`Complaint ${status}.`); setOpen(null); setMarks(''); setNote('')
      } catch (e) { setApiError(e instanceof Error ? e.message : 'Request failed') }
      return
    }
    mutate(`Complaint ${status} (demo)`, (d) => { const r = d.complaints.find((x) => x.id === current.id); if (r) { r.status = status; r.history = [...r.history, `${status} by Demo Admin${corrected !== null ? ` · corrected marks ${corrected}` : ''}${note ? ` · ${note}` : ''}`] } })
    setNotice(`Demo: complaint ${status}. ${corrected !== null ? 'Student-visible result updates only after backend validation (Stage C).' : ''}`); setOpen(null); setMarks(''); setNote('')
  }
  return (
    <div className="space-y-4">
      <PageHeader title="Complaints & Appeals" description="Students appeal written evaluations here. Review the answer, original AI grading and rubric before correcting marks." />
      {realAdmin ? <p className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">Live data — showing real backend records.</p> : <DemoNotice />}
      {apiError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-700">{apiError}</p>}
      {notice && <p role="status" className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">{notice}</p>}
      <Card>
        <div className="mb-3 w-44"><Select label="Complaint status filter" value={statusF} onChange={setStatusF}><option value="all">All statuses</option>{['open', 'resolved', 'rejected', 'closed'].map((x) => <option key={x}>{x}</option>)}</Select></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-[13px]">
          <thead><tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">{['Student', 'Exam / Question', 'AI marks', 'Reason', 'Date', 'Status', 'Action'].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
          <tbody>{items.length === 0 && <EmptyRow colSpan={7} text="No complaints for this status." />}
            {items.map((c) => <tr key={c.id} className="border-b border-slate-100"><td className="py-2.5 pr-3 font-semibold">{c.studentName}</td><td className="py-2.5 pr-3">{c.examTitle}<span className="block max-w-[260px] truncate text-[12px] text-slate-400">{c.questionText}</span></td><td className="py-2.5 pr-3">{c.aiMarks}</td><td className="max-w-[260px] py-2.5 pr-3"><span className="line-clamp-2">{c.reason}</span></td><td className="whitespace-nowrap py-2.5 pr-3">{c.submittedAt.slice(0, 10)}</td><td className="py-2.5 pr-3"><Badge tone={statusTone(c.status)}>{c.status}</Badge></td><td className="py-2.5"><button type="button" onClick={() => setOpen(c.id)} className={btnSmall}><Eye className="h-3.5 w-3.5" /> Open case</button></td></tr>)}</tbody></table></div>
      </Card>
      <Modal open={open !== null} title={realAdmin ? 'Complaint case' : 'Complaint case (demo)'} onClose={() => setOpen(null)} wide>
        {current && <div className="space-y-3 text-[13px] leading-6">
          <div className="flex flex-wrap gap-2"><Badge tone={statusTone(current.status)}>{current.status}</Badge><Badge tone="slate">Original AI marks: {current.aiMarks}</Badge></div>
          <p><strong>Student:</strong> {current.studentName} · <strong>Exam:</strong> {current.examTitle}</p>
          <p><strong>Question:</strong> {current.questionText}</p>
          <p><strong>Reason:</strong> {current.reason}</p>
          <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-[12px] text-slate-400">Demo placeholder — original answer image (private storage in Stage C)</div>
          <p><strong>Case history:</strong></p><ul className="list-disc pl-5 text-slate-600">{current.history.map((h, i) => <li key={i}>{h}</li>)}</ul>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Corrected marks (optional)"><input type="number" min="0" className={inputCls} value={marks} onChange={(e) => setMarks(e.target.value)} /></Field>
            <Field label="Reviewer explanation"><input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Explain the decision…" /></Field>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => void act('resolved')} className={btnPrimary}>{realAdmin ? 'Approve & resolve' : 'Approve & resolve (demo)'}</button>
            <button type="button" onClick={() => void act('rejected')} className={btnSecondary}>Reject complaint</button>
            <button type="button" onClick={() => void act('closed')} className={btnSecondary}>Close case</button>
          </div>
          <p className="text-[11px] text-slate-400">{realAdmin ? 'Resolving updates the complaint on the server.' : 'Demo only — no student result is changed by this frontend action.'}</p>
        </div>}
      </Modal>
    </div>
  )
}

export function UsersPage() {
  const { token, realAdmin } = useRealAdmin()
  const demo = useAdminState()
  const [apiSlice, setApiSlice] = useState<Awaited<ReturnType<typeof loadUsers>> | null>(null)
  const [apiError, setApiError] = useState('')
  const load = useCallback(async () => {
    if (!realAdmin || !token) { setApiSlice(null); return }
    try { setApiSlice(await loadUsers(token)); setApiError('') } catch (e) { setApiError(e instanceof Error ? e.message : 'Request failed') }
  }, [token, realAdmin])
  useEffect(() => { void load() }, [load])
  const s = realAdmin && apiSlice ? { ...demo, ...apiSlice } : demo
  const [query, setQuery] = useState(''); const [roleF, setRoleF] = useState('all'); const [statusF, setStatusF] = useState('all'); const [viewId, setViewId] = useState<string | null>(null); const [notice, setNotice] = useState('')
  const [userDetail, setUserDetail] = useState<Record<string, unknown> | null>(null)
  const filtered = useMemo(() => s.users.filter((u) => (!query || u.name.toLowerCase().includes(query.toLowerCase()) || u.email.toLowerCase().includes(query.toLowerCase())) && (roleF === 'all' || u.role === roleF) && (statusF === 'all' || u.status === statusF)), [s, query, roleF, statusF])
  const paged = usePaged(filtered, 8)
  const view = s.users.find((u) => u.id === viewId)
  async function toggleStatus(id: string) {
    const u = s.users.find((x) => x.id === id); if (!u) return
    if (realAdmin && token) {
      try { await adminCoreApi.setUserActive(token, id, u.status !== 'active'); await load(); setNotice('Account status updated.') } catch (e) { setApiError(e instanceof Error ? e.message : 'Request failed') }
      return
    }
    mutate('User account toggled (demo)', (d) => { const r = d.users.find((x) => x.id === id); if (r) r.status = r.status === 'active' ? 'inactive' : 'active' }); setNotice('Demo: account status toggled. Role changes are NOT allowed from this frontend.')
  }
  async function openProfile(id: string) {
    setViewId(id); setUserDetail(null)
    if (realAdmin && token) {
      try { const detail = await adminCoreApi.userDetail(token, id); if (detail && typeof detail === 'object') setUserDetail(detail as Record<string, unknown>) } catch { setUserDetail(null) }
    }
  }
  return (
    <div className="space-y-4">
      <PageHeader title="User Management" description="Roles are preserved from the backend (student / staff / admin). No arbitrary role changes from the frontend." />
      {realAdmin ? <p className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">Live data — showing real backend records.</p> : <DemoNotice>Reading demo users only. Activate/deactivate here is a demo mutation; real authorization is server-side in Stage C.</DemoNotice>}
      {apiError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-700">{apiError}</p>}
      {notice && <p role="status" className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">{notice}</p>}
      <Card>
        <div className="mb-3 flex flex-wrap gap-2"><SearchBox value={query} onChange={setQuery} placeholder="Search name or email…" />
          <div className="w-36"><Select label="Role filter" value={roleF} onChange={setRoleF}><option value="all">All roles</option><option>student</option><option>staff</option><option>admin</option></Select></div>
          <div className="w-36"><Select label="Status filter" value={statusF} onChange={setStatusF}><option value="all">All statuses</option><option>active</option><option>inactive</option><option>suspended</option></Select></div></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[840px] text-left text-[13px]">
          <thead><tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">{['Name', 'Email', 'Role', 'Class', 'Registered', 'Status', 'Last activity', 'Actions'].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
          <tbody>{paged.slice.length === 0 && <EmptyRow colSpan={8} text="No users match." />}
            {paged.slice.map((u) => <tr key={u.id} className="border-b border-slate-100"><td className="py-2.5 pr-3 font-semibold">{u.name}</td><td className="py-2.5 pr-3">{u.email}</td><td className="py-2.5 pr-3"><Badge tone={u.role === 'admin' ? 'red' : u.role === 'staff' ? 'violet' : 'slate'}>{u.role}</Badge></td><td className="py-2.5 pr-3">{u.className ?? '—'}</td><td className="py-2.5 pr-3">{u.registeredAt.slice(0, 10)}</td><td className="py-2.5 pr-3"><Badge tone={statusTone(u.status)}>{u.status}</Badge></td><td className="py-2.5 pr-3">{u.lastActivity?.slice(0, 10) ?? '—'}</td>
              <td className="py-2.5"><div className="flex gap-1"><button type="button" onClick={() => void openProfile(u.id)} className={btnSmall}><Eye className="h-3.5 w-3.5" /> Profile</button><button type="button" onClick={() => void toggleStatus(u.id)} className={btnSmall}>{u.status === 'active' ? 'Deactivate' : 'Activate'}</button></div></td></tr>)}</tbody></table></div>
        <Pagination page={paged.page} totalPages={paged.totalPages} onPage={paged.setPage} />
      </Card>
      <Modal open={view !== null && view !== undefined} title={realAdmin ? 'User profile' : 'User profile (demo)'} onClose={() => setViewId(null)}>
        {view && <div className="space-y-2 text-[13px] leading-6">
          <p><strong>{view.name}</strong> · {view.email}</p>
          <p>Role: {view.role} · Class: {view.className ?? '—'} · Status: {view.status}</p>
          <p>Registered: {view.registeredAt.slice(0, 10)} · Last activity: {view.lastActivity?.slice(0, 10) ?? '—'}</p>
          <p><strong>Exam history{realAdmin ? '' : ' (demo)'}:</strong> {view.examCount} attempts</p>
          <p><strong>Subscription{realAdmin ? '' : ' (demo)'}:</strong> {view.subscription}</p>
          {userDetail && typeof userDetail.evaluationCount === 'number' && <p><strong>Evaluations:</strong> {userDetail.evaluationCount}</p>}
          {userDetail && typeof userDetail.complaintCount === 'number' && <p><strong>Complaints:</strong> {userDetail.complaintCount}</p>}
          <p className="text-slate-500">Support/complaint history: {s.complaints.filter((c) => c.studentName === view.name).length} complaint(s) in {realAdmin ? 'loaded data' : 'demo data'}.</p>
          <Link to="/admin/complaints" className="text-sky-700 underline">View complaints</Link>
        </div>}
      </Modal>
    </div>
  )
}
