import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Archive, Pencil, Plus, Send } from 'lucide-react'
import { mutate, uid, useAdminState } from '../../services/adminDemoService'
import { adminCoreApi } from '../../services/adminApi'
import { loadContents, loadNotifications, loadResources, useRealAdmin } from './adminData'
import { Badge, btnPrimary, btnSecondary, btnSmall, Card, DemoNotice, EmptyRow, Field, inputCls, Modal, PageHeader, SearchBox, Select, statusTone } from '../../components/admin/AdminUi'

export function ResourcesPage() {
  const { token, realAdmin } = useRealAdmin()
  const demo = useAdminState()
  const [apiSlice, setApiSlice] = useState<Awaited<ReturnType<typeof loadResources>> | null>(null)
  const [apiError, setApiError] = useState('')
  const load = useCallback(async () => {
    if (!realAdmin || !token) { setApiSlice(null); return }
    try { setApiSlice(await loadResources(token)); setApiError('') } catch (e) { setApiError(e instanceof Error ? e.message : 'Request failed') }
  }, [token, realAdmin])
  useEffect(() => { void load() }, [load])
  const s = realAdmin && apiSlice ? { ...demo, ...apiSlice } : demo
  const [query, setQuery] = useState(''); const [kindF, setKindF] = useState('all'); const [modal, setModal] = useState<null | 'new' | string>(null); const [form, setForm] = useState({ title: '', description: '', kind: 'notes', classId: '', subjectId: '', chapterId: '', language: 'bn', url: '', visibility: 'draft' }); const [err, setErr] = useState('')
  const items = useMemo(() => s.resources.filter((r) => (!query || r.title.toLowerCase().includes(query.toLowerCase())) && (kindF === 'all' || r.kind === kindF)), [s, query, kindF])
  function openNew() { setForm({ title: '', description: '', kind: 'notes', classId: s.classes[0]?.id ?? '', subjectId: '', chapterId: '', language: 'bn', url: '', visibility: 'draft' }); setErr(''); setModal('new') }
  function openEdit(id: string) { const r = s.resources.find((x) => x.id === id); if (!r) return; setForm({ title: r.title, description: r.description ?? '', kind: r.kind, classId: r.classId ?? '', subjectId: r.subjectId ?? '', chapterId: r.chapterId ?? '', language: r.language, url: r.url, visibility: r.visibility }); setErr(''); setModal(id) }
  async function archiveResource(id: string) {
    if (realAdmin && token) {
      try { await adminCoreApi.updateResource(token, id, { visibility: 'archived' }); await load() } catch (e) { setApiError(e instanceof Error ? e.message : 'Request failed') }
      return
    }
    mutate('Resource archived (demo)', (d) => { const x = d.resources.find((y) => y.id === id); if (x) x.visibility = 'archived' })
  }
  async function save(e: FormEvent) {
    e.preventDefault(); if (!form.title.trim() || !form.url.trim()) { setErr('Title and file/resource URL are required.'); return }
    const payload = { title: form.title.trim(), description: form.description || undefined, kind: form.kind as 'book' | 'pdf' | 'notes' | 'reference', classId: form.classId || undefined, subjectId: form.subjectId || undefined, chapterId: form.chapterId || undefined, language: form.language as 'bn' | 'en', url: form.url.trim(), visibility: form.visibility as 'draft' | 'published' | 'archived' }
    if (realAdmin && token) {
      try {
        if (modal === 'new') await adminCoreApi.createResource(token, payload)
        else if (modal) await adminCoreApi.updateResource(token, modal, payload)
        await load(); setModal(null)
      } catch (err2) { setErr(err2 instanceof Error ? err2.message : 'Request failed') }
      return
    }
    mutate('Learning resource saved (demo)', (d) => {
      if (modal === 'new') d.resources.push({ id: uid('res'), ...payload }); else { const r = d.resources.find((x) => x.id === modal); if (r) Object.assign(r, payload) }
    }); setModal(null)
  }
  return (
    <div className="space-y-4">
      <PageHeader title="Learning Resources" description="Books, PDFs, notes and chapter resources. Private files use controlled access in Stage C." action={<button type="button" onClick={openNew} className={btnPrimary}><Plus className="h-4 w-4" /> Add Resource</button>} />
      {realAdmin ? <p className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">Live data — showing real backend records.</p> : <DemoNotice />}
      {apiError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-700">{apiError}</p>}
      <Card>
        <div className="mb-3 flex flex-wrap gap-2"><SearchBox value={query} onChange={setQuery} placeholder="Search resources…" />
          <div className="w-40"><Select label="Resource kind filter" value={kindF} onChange={setKindF}><option value="all">All kinds</option><option>book</option><option>pdf</option><option>notes</option><option>reference</option></Select></div></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-[13px]">
          <thead><tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">{['Title', 'Kind', 'Class / Subject', 'Language', 'Visibility', 'Actions'].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
          <tbody>{items.length === 0 && <EmptyRow colSpan={6} text="No resources match." />}
            {items.map((r) => <tr key={r.id} className="border-b border-slate-100"><td className="py-2.5 pr-3"><p className="font-semibold">{r.title}</p><p className="text-[11px] text-slate-400">{r.description ?? r.url}</p></td><td className="py-2.5 pr-3"><Badge>{r.kind}</Badge></td><td className="py-2.5 pr-3">{s.classes.find((c) => c.id === r.classId)?.name ?? '—'} / {s.subjects.find((x) => x.id === r.subjectId)?.nameBn ?? '—'}</td><td className="py-2.5 pr-3">{r.language === 'bn' ? 'বাংলা' : 'English'}</td><td className="py-2.5 pr-3"><Badge tone={statusTone(r.visibility)}>{r.visibility}</Badge></td>
              <td className="py-2.5"><div className="flex gap-1"><button type="button" onClick={() => openEdit(r.id)} className={btnSmall}><Pencil className="h-3.5 w-3.5" /> Edit</button><button type="button" onClick={() => void archiveResource(r.id)} className={btnSmall}><Archive className="h-3.5 w-3.5" /> Archive</button></div></td></tr>)}</tbody></table></div>
      </Card>
      <Modal open={modal !== null} title={modal === 'new' ? (realAdmin ? 'Add resource' : 'Add resource (demo)') : (realAdmin ? 'Edit resource' : 'Edit resource (demo)')} onClose={() => setModal(null)}>
        <form onSubmit={save} className="space-y-3" noValidate>
          {err && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-700">{err}</p>}
          <Field label="Title *"><input className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label="Description"><textarea rows={2} className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Kind"><Select label="Kind" value={form.kind} onChange={(v) => setForm({ ...form, kind: v })}><option>book</option><option>pdf</option><option>notes</option><option>reference</option></Select></Field>
            <Field label="Language"><Select label="Language" value={form.language} onChange={(v) => setForm({ ...form, language: v })}><option value="bn">বাংলা</option><option value="en">English</option></Select></Field>
            <Field label="Class"><Select label="Class" value={form.classId} onChange={(v) => setForm({ ...form, classId: v })}><option value="">—</option>{s.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
            <Field label="Subject"><Select label="Subject" value={form.subjectId} onChange={(v) => setForm({ ...form, subjectId: v })}><option value="">—</option>{s.subjects.map((x) => <option key={x.id} value={x.id}>{x.nameBn}</option>)}</Select></Field>
            <Field label="Chapter (if applicable)"><Select label="Chapter" value={form.chapterId} onChange={(v) => setForm({ ...form, chapterId: v })}><option value="">—</option>{s.chapters.map((c) => <option key={c.id} value={c.id}>{c.nameBn}</option>)}</Select></Field>
            <Field label="Visibility"><Select label="Visibility" value={form.visibility} onChange={(v) => setForm({ ...form, visibility: v })}><option>draft</option><option>published</option><option>archived</option></Select></Field>
          </div>
          <Field label="File or resource URL *"><input className={inputCls} value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="Private storage URL / signed link (Stage C)" /></Field>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setModal(null)} className={btnSecondary}>বাতিল</button><button type="submit" className={btnPrimary}>{realAdmin ? 'Save' : 'Save (demo)'}</button></div>
        </form>
      </Modal>
    </div>
  )
}

export function WebsiteContentPage() {
  const { token, realAdmin } = useRealAdmin()
  const demo = useAdminState()
  const [apiSlice, setApiSlice] = useState<Awaited<ReturnType<typeof loadContents>> | null>(null)
  const [apiError, setApiError] = useState('')
  const load = useCallback(async () => {
    if (!realAdmin || !token) { setApiSlice(null); return }
    try { setApiSlice(await loadContents(token)); setApiError('') } catch (e) { setApiError(e instanceof Error ? e.message : 'Request failed') }
  }, [token, realAdmin])
  useEffect(() => { void load() }, [load])
  const s = realAdmin && apiSlice ? { ...demo, ...apiSlice } : demo
  const [kindF, setKindF] = useState('all'); const [modal, setModal] = useState<null | 'new' | string>(null); const [form, setForm] = useState({ kind: 'faq', title: '', body: '', status: 'draft' }); const [err, setErr] = useState('')
  const items = s.contents.filter((c) => kindF === 'all' || c.kind === kindF)
  async function publish(id: string) {
    if (realAdmin && token) {
      try { await adminCoreApi.updateContent(token, id, { status: 'published' }); await load() } catch (e) { setApiError(e instanceof Error ? e.message : 'Request failed') }
      return
    }
    mutate('Content published (demo)', (d) => { const r = d.contents.find((x) => x.id === id); if (r) r.status = 'published' })
  }
  async function save(e: FormEvent) { e.preventDefault(); if (!form.title.trim()) { setErr('Title is required.'); return }
    const payload = { kind: form.kind as 'faq' | 'blog' | 'announcement' | 'home' | 'feature' | 'contact', title: form.title.trim(), body: form.body, status: form.status as 'draft' | 'published' }
    if (realAdmin && token) {
      try {
        if (modal === 'new') await adminCoreApi.createContent(token, payload)
        else if (modal) await adminCoreApi.updateContent(token, modal, payload)
        await load(); setModal(null)
      } catch (err2) { setErr(err2 instanceof Error ? err2.message : 'Request failed') }
      return
    }
    mutate('Website content saved (demo)', (d) => {
      if (modal === 'new') d.contents.push({ id: uid('ct'), ...payload }); else { const r = d.contents.find((x) => x.id === modal); if (r) Object.assign(r, payload) } }); setModal(null) }
  return (
    <div className="space-y-4">
      <PageHeader title="Website Content (Light CMS)" description="FAQ, blog, announcements, home/features/contact — draft or published. Intentionally simple." action={<button type="button" onClick={() => { setForm({ kind: 'faq', title: '', body: '', status: 'draft' }); setErr(''); setModal('new') }} className={btnPrimary}><Plus className="h-4 w-4" /> New Content</button>} />
      {realAdmin ? <p className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">Live data — showing real backend records.</p> : <DemoNotice />}
      {apiError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-700">{apiError}</p>}
      <Card>
        <div className="mb-3 w-44"><Select label="Content kind filter" value={kindF} onChange={setKindF}><option value="all">All kinds</option>{['faq', 'blog', 'announcement', 'home', 'feature', 'contact'].map((x) => <option key={x}>{x}</option>)}</Select></div>
        <div className="space-y-2">{items.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3">
            <div className="min-w-0"><p className="text-[13px] font-semibold">{c.title}</p><p className="line-clamp-1 text-[12px] text-slate-400">{c.body}</p></div>
            <div className="flex items-center gap-2"><Badge>{c.kind}</Badge><Badge tone={statusTone(c.status)}>{c.status}</Badge>
              <button type="button" onClick={() => { setForm({ kind: c.kind, title: c.title, body: c.body, status: c.status }); setErr(''); setModal(c.id) }} className={btnSmall}><Pencil className="h-3.5 w-3.5" /> Edit</button>
              {c.status === 'draft' && <button type="button" onClick={() => void publish(c.id)} className={btnSmall}><Send className="h-3.5 w-3.5" /> Publish</button>}
            </div></div>
        ))}{items.length === 0 && <p className="text-[13px] text-slate-400">No content items.</p>}</div>
      </Card>
      <Modal open={modal !== null} title={modal === 'new' ? (realAdmin ? 'New content' : 'New content (demo)') : (realAdmin ? 'Edit content' : 'Edit content (demo)')} onClose={() => setModal(null)}>
        <form onSubmit={save} className="space-y-3" noValidate>
          {err && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-700">{err}</p>}
          <Field label="Kind"><Select label="Kind" value={form.kind} onChange={(v) => setForm({ ...form, kind: v })}>{['faq', 'blog', 'announcement', 'home', 'feature', 'contact'].map((x) => <option key={x}>{x}</option>)}</Select></Field>
          <Field label="Title *"><input className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label="Body"><textarea rows={5} className={inputCls} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} /></Field>
          <Field label="Status"><Select label="Status" value={form.status} onChange={(v) => setForm({ ...form, status: v })}><option>draft</option><option>published</option></Select></Field>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setModal(null)} className={btnSecondary}>বাতিল</button><button type="submit" className={btnPrimary}>{realAdmin ? 'Save' : 'Save (demo)'}</button></div>
        </form>
      </Modal>
    </div>
  )
}

export function AdminNotificationsPage() {
  const { token, realAdmin } = useRealAdmin()
  const demo = useAdminState()
  const [apiSlice, setApiSlice] = useState<Awaited<ReturnType<typeof loadNotifications>> | null>(null)
  const [apiError, setApiError] = useState('')
  const load = useCallback(async () => {
    if (!realAdmin || !token) { setApiSlice(null); return }
    try { setApiSlice(await loadNotifications(token)); setApiError('') } catch (e) { setApiError(e instanceof Error ? e.message : 'Request failed') }
  }, [token, realAdmin])
  useEffect(() => { void load() }, [load])
  const s = realAdmin && apiSlice ? { ...demo, ...apiSlice } : demo
  const [modal, setModal] = useState(false); const [form, setForm] = useState({ title: '', message: '', audience: 'All students', publishAt: '' }); const [err, setErr] = useState(''); const [notice, setNotice] = useState('')
  async function publishNow(id: string) {
    if (realAdmin && token) {
      try { await adminCoreApi.updateNotification(token, id, { status: 'sent' }); await load() } catch (e) { setApiError(e instanceof Error ? e.message : 'Request failed') }
      return
    }
    mutate('Notification sent (demo)', (d) => { const r = d.notifications.find((x) => x.id === id); if (r) r.status = 'sent' })
  }
  async function create(e: FormEvent) { e.preventDefault(); if (!form.title.trim() || !form.message.trim()) { setErr('Title and message are required.'); return }
    if (realAdmin && token) {
      try {
        await adminCoreApi.createNotification(token, { title: form.title.trim(), message: form.message.trim(), audience: form.audience, publishAt: form.publishAt || undefined, status: form.publishAt ? 'scheduled' : 'draft' })
        await load(); setModal(false); setNotice('Notification prepared.'); setForm({ title: '', message: '', audience: 'All students', publishAt: '' })
      } catch (err2) { setErr(err2 instanceof Error ? err2.message : 'Request failed') }
      return
    }
    mutate('Notification prepared (demo)', (d) => { d.notifications.unshift({ id: uid('n'), title: form.title.trim(), message: form.message.trim(), audience: form.audience, publishAt: form.publishAt || new Date().toISOString(), status: form.publishAt ? 'scheduled' : 'draft' }) })
    setModal(false); setNotice('Demo: notification prepared. Nothing is actually sent to students in this stage.'); setForm({ title: '', message: '', audience: 'All students', publishAt: '' }) }
  return (
    <div className="space-y-4">
      <PageHeader title="Notifications" description="Prepare announcements for all students, a class, or a selected group." action={<button type="button" onClick={() => { setErr(''); setModal(true) }} className={btnPrimary}><Send className="h-4 w-4" /> New Announcement</button>} />
      {realAdmin ? <p className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">Live data — showing real backend records.</p> : <DemoNotice />}
      {apiError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-700">{apiError}</p>}
      {notice && <p role="status" className="rounded-lg bg-sky-50 px-3 py-2 text-[13px] text-sky-900">{notice}</p>}
      <Card><div className="space-y-2">{s.notifications.map((n) => (
        <div key={n.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3">
          <div><p className="text-[13px] font-semibold">{n.title}</p><p className="text-[12px] text-slate-400">{n.message} · {n.audience} · {n.publishAt.slice(0, 16).replace('T', ' ')}</p></div>
          <div className="flex gap-2"><Badge tone={statusTone(n.status)}>{n.status}</Badge>{n.status !== 'sent' && <button type="button" onClick={() => void publishNow(n.id)} className={btnSmall}>{realAdmin ? 'Publish now' : 'Publish now (demo)'}</button>}</div>
        </div>
      ))}{s.notifications.length === 0 && <p className="text-[13px] text-slate-400">No notifications yet.</p>}</div></Card>
      <Modal open={modal} title={realAdmin ? 'Prepare announcement' : 'Prepare announcement (demo)'} onClose={() => setModal(false)}>
        <form onSubmit={create} className="space-y-3" noValidate>
          {err && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-700">{err}</p>}
          <Field label="Title *"><input className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
          <Field label="Message *"><textarea rows={3} className={inputCls} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></Field>
          <Field label="Audience"><Select label="Audience" value={form.audience} onChange={(v) => setForm({ ...form, audience: v })}><option>All students</option>{s.classes.map((c) => <option key={c.id}>{c.name}</option>)}<option>Premium subscribers (demo group)</option></Select></Field>
          <Field label="Publish time (blank = draft)"><input type="datetime-local" className={inputCls} value={form.publishAt} onChange={(e) => setForm({ ...form, publishAt: e.target.value })} /></Field>
          <div className="flex justify-end gap-2"><button type="button" onClick={() => setModal(false)} className={btnSecondary}>বাতিল</button><button type="submit" className={btnPrimary}>{realAdmin ? 'Prepare' : 'Prepare (demo)'}</button></div>
        </form>
      </Modal>
    </div>
  )
}
