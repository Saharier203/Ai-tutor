import { useMemo, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ArrowDown, ArrowUp, Pencil, Plus, Power } from 'lucide-react'
import { mutate, uid, useAdminState } from '../../services/adminDemoService'
import { Badge, btnPrimary, btnSecondary, btnSmall, Card, Confirm, DemoNotice, EmptyRow, Field, inputCls, Modal, PageHeader, Pagination, SearchBox, Select, statusTone, usePaged } from '../../components/admin/AdminUi'

type Tab = 'classes' | 'curricula' | 'subjects' | 'chapters' | 'topics'
const tabs: { id: Tab; label: string }[] = [
  { id: 'classes', label: 'Classes' }, { id: 'curricula', label: 'Curriculum Versions' }, { id: 'subjects', label: 'Subjects' }, { id: 'chapters', label: 'Chapters' }, { id: 'topics', label: 'Topics' },
]

export default function AcademicPage() {
  const [params, setParams] = useSearchParams()
  const tab = (tabs.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'classes') as Tab
  const s = useAdminState()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [classFilter, setClassFilter] = useState('')
  const [curFilter, setCurFilter] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('')
  const [chapterFilter, setChapterFilter] = useState('')
  const [modal, setModal] = useState<null | 'new' | string>(null) // entity id or 'new'
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [form, setForm] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')

  const className = (id?: string) => s.classes.find((c) => c.id === id)?.name ?? '—'
  const curName = (id?: string) => s.curricula.find((c) => c.id === id)?.name ?? '—'
  const subName = (id?: string) => s.subjects.find((x) => x.id === id)?.nameBn ?? '—'
  const chName = (id?: string) => s.chapters.find((c) => c.id === id)?.nameBn ?? '—'

  function setTab(t: Tab) { setParams({ tab: t }); setModal(null) }
  function openNew() {
    setFormError('')
    const firstClass = s.classes[0]?.id ?? ''
    const firstCur = s.curricula.find((c) => c.classId === firstClass)?.id ?? s.curricula[0]?.id ?? ''
    const firstSub = s.subjects.find((x) => x.curriculumVersionId === firstCur)?.id ?? s.subjects[0]?.id ?? ''
    const firstCh = s.chapters.find((c) => c.subjectId === firstSub)?.id ?? s.chapters[0]?.id ?? ''
    setForm({ name: '', nameBn: '', order: '1', classId: firstClass, curriculumVersionId: firstCur, subjectId: firstSub, chapterId: firstCh, year: '2026', language: 'bn', chapterNumber: '1', description: '', icon: '' })
    setModal('new')
  }
  function openEdit(id: string) {
    setFormError('')
    const list: Record<Tab, { id: string }[]> = { classes: s.classes, curricula: s.curricula, subjects: s.subjects, chapters: s.chapters, topics: s.topics }
    const rec = list[tab].find((x) => x.id === id) as unknown as Record<string, string | number>
    setForm(Object.fromEntries(Object.entries(rec).map(([k, v]) => [k, String(v ?? '')])))
    setModal(id)
  }
  function save(e: FormEvent) {
    e.preventDefault()
    if (!form.name?.trim()) { setFormError('English name is required.'); return }
    const editing = modal !== 'new' && modal !== null
    const base = { name: form.name.trim(), nameBn: form.nameBn?.trim() || form.name.trim(), order: Number(form.order || 1) }
    mutate(`${tab} ${editing ? 'updated' : 'created'} (demo)`, (d) => {
      if (tab === 'classes') {
        if (editing) { const r = d.classes.find((x) => x.id === modal); if (r) Object.assign(r, base, { description: form.description || undefined }) }
        else d.classes.push({ id: uid('class'), ...base, isActive: true, description: form.description || undefined })
      } else if (tab === 'curricula') {
        const payload = { ...base, classId: form.classId, year: Number(form.year || 2026), language: (form.language === 'en' ? 'en' : 'bn') as 'bn' | 'en' }
        if (editing) { const r = d.curricula.find((x) => x.id === modal); if (r) Object.assign(r, payload) }
        else d.curricula.push({ id: uid('cur'), ...payload, isActive: true })
      } else if (tab === 'subjects') {
        const payload = { ...base, classId: form.classId, curriculumVersionId: form.curriculumVersionId, description: form.description || undefined, icon: form.icon || undefined }
        if (editing) { const r = d.subjects.find((x) => x.id === modal); if (r) Object.assign(r, payload) }
        else d.subjects.push({ id: uid('sub'), ...payload, isActive: true })
      } else if (tab === 'chapters') {
        const subj = d.subjects.find((x) => x.id === form.subjectId)
        const payload = { ...base, subjectId: form.subjectId, classId: subj?.classId ?? form.classId, curriculumVersionId: subj?.curriculumVersionId ?? form.curriculumVersionId, chapterNumber: Number(form.chapterNumber || base.order), description: form.description || undefined }
        if (editing) { const r = d.chapters.find((x) => x.id === modal); if (r) Object.assign(r, payload) }
        else d.chapters.push({ id: uid('ch'), ...payload, isActive: true })
      } else {
        const payload = { ...base, chapterId: form.chapterId }
        if (editing) { const r = d.topics.find((x) => x.id === modal); if (r) Object.assign(r, payload) }
        else d.topics.push({ id: uid('top'), ...payload, isActive: true })
      }
    })
    setModal(null)
  }
  function toggleActive(id: string) {
    mutate(`${tab} active toggled (demo)`, (d) => {
      const list = (d as unknown as Record<Tab, { id: string; isActive: boolean }[]>)[tab]
      const r = list.find((x) => x.id === id); if (r) r.isActive = !r.isActive
    })
    setConfirmId(null)
  }
  function move(id: string, dir: 1 | -1) {
    mutate(`${tab} reordered (demo)`, (d) => {
      const list = (d as unknown as Record<Tab, { id: string; order: number }[]>)[tab]
      const i = list.findIndex((x) => x.id === id); const j = i + dir
      if (i < 0 || j < 0 || j >= list.length) return
      const tmp = list[i].order; list[i].order = list[j].order; list[j].order = tmp
      list.sort((a, b) => a.order - b.order)
    })
  }

  const filtered = useMemo(() => {
    const q = query.toLowerCase()
    const match = (name: string, nameBn: string, active: boolean) => (!q || name.toLowerCase().includes(q) || nameBn.toLowerCase().includes(q)) && (statusFilter === 'all' || (statusFilter === 'active' ? active : !active))
    if (tab === 'classes') return s.classes.filter((c) => match(c.name, c.nameBn, c.isActive)).sort((a, b) => a.order - b.order)
    if (tab === 'curricula') return s.curricula.filter((c) => (!classFilter || c.classId === classFilter) && match(c.name, c.nameBn, c.isActive)).sort((a, b) => a.order - b.order)
    if (tab === 'subjects') return s.subjects.filter((x) => (!classFilter || x.classId === classFilter) && (!curFilter || x.curriculumVersionId === curFilter) && match(x.name, x.nameBn, x.isActive)).sort((a, b) => a.order - b.order)
    if (tab === 'chapters') return s.chapters.filter((x) => (!classFilter || x.classId === classFilter) && (!subjectFilter || x.subjectId === subjectFilter) && match(x.name, x.nameBn, x.isActive)).sort((a, b) => a.order - b.order)
    return s.topics.filter((x) => (!chapterFilter || x.chapterId === chapterFilter) && match(x.name, x.nameBn, x.isActive)).sort((a, b) => a.order - b.order)
  }, [s, tab, query, statusFilter, classFilter, curFilter, subjectFilter, chapterFilter])
  const curForClass = (classId: string) => s.curricula.filter((c) => c.classId === classId)
  const subsForCur = (curId: string) => s.subjects.filter((x) => x.curriculumVersionId === curId)

  const displayRows: { id: string; cols: string[]; active: boolean }[] = filtered.map((r) => {
    const rec = r as unknown as Record<string, string | number | boolean>
    if (tab === 'classes') return { id: String(rec.id), cols: [String(rec.name), String(rec.nameBn), `Order ${rec.order}`, `${s.curricula.filter((c) => c.classId === rec.id).length} curriculum version(s)`], active: Boolean(rec.isActive) }
    if (tab === 'curricula') return { id: String(rec.id), cols: [String(rec.name), String(rec.nameBn), className(String(rec.classId)), `${rec.year} · ${rec.language === 'bn' ? 'Bangla' : 'English'}`, `${s.subjects.filter((x) => x.curriculumVersionId === rec.id).length} subject(s)`], active: Boolean(rec.isActive) }
    if (tab === 'subjects') return { id: String(rec.id), cols: [String(rec.name), String(rec.nameBn), className(String(rec.classId)), curName(String(rec.curriculumVersionId)), `${s.chapters.filter((c) => c.subjectId === rec.id).length} chapter(s)`], active: Boolean(rec.isActive) }
    if (tab === 'chapters') return { id: String(rec.id), cols: [`#${rec.chapterNumber} ${rec.name}`, String(rec.nameBn), subName(String(rec.subjectId)), `${s.topics.filter((t) => t.chapterId === rec.id).length} topic(s)`], active: Boolean(rec.isActive) }
    return { id: String(rec.id), cols: [String(rec.name), String(rec.nameBn), chName(String(rec.chapterId))], active: Boolean(rec.isActive) }
  })
  const paged = usePaged(displayRows, 8)

  return (
    <div className="space-y-4">
      <PageHeader title="Academic Management" description="Class → Curriculum Version → Subject → Chapter → Topic. Dependent dropdowns filter each level." action={<button type="button" onClick={openNew} className={btnPrimary}><Plus className="h-4 w-4" /> Add {tabs.find((t) => t.id === tab)?.label.replace(/s$/, '')}</button>} />
      <DemoNotice>Demo changes are kept only in this browser session and reset on reload. Backend APIs (Stage C) will persist them.</DemoNotice>
      <div className="flex flex-wrap gap-1" role="tablist" aria-label="Academic sections">
        {tabs.map((t) => <button key={t.id} role="tab" aria-selected={tab === t.id} type="button" onClick={() => setTab(t.id)} className={`rounded-lg px-3 py-2 text-[13px] font-semibold ${tab === t.id ? 'bg-[#0B2B3A] text-white' : 'border border-slate-300 bg-white text-slate-600'}`}>{t.label}</button>)}
      </div>
      <Card>
        <div className="mb-3 flex flex-wrap gap-2">
          <SearchBox value={query} onChange={setQuery} placeholder={`Search ${tab}…`} />
          <div className="w-36"><Select label="Status filter" value={statusFilter} onChange={setStatusFilter}><option value="all">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></Select></div>
          {tab !== 'classes' && (
            <div className="w-40"><Select label="Class filter" value={classFilter} onChange={(v) => { setClassFilter(v); setCurFilter(''); setSubjectFilter('') }}><option value="">All classes</option>{s.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>
          )}
          {(tab === 'subjects') && (
            <div className="w-44"><Select label="Curriculum filter" value={curFilter} onChange={setCurFilter}><option value="">All curricula</option>{s.curricula.filter((c) => !classFilter || c.classId === classFilter).map((c) => <option key={c.id} value={c.id}>{c.name} ({c.language})</option>)}</Select></div>
          )}
          {tab === 'chapters' && (
            <div className="w-44"><Select label="Subject filter" value={subjectFilter} onChange={setSubjectFilter}><option value="">All subjects</option>{s.subjects.filter((x) => !classFilter || x.classId === classFilter).map((x) => <option key={x.id} value={x.id}>{x.nameBn}</option>)}</Select></div>
          )}
          {tab === 'topics' && (
            <div className="w-44"><Select label="Chapter filter" value={chapterFilter} onChange={setChapterFilter}><option value="">All chapters</option>{s.chapters.map((c) => <option key={c.id} value={c.id}>{c.nameBn}</option>)}</Select></div>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[13px]">
            <thead><tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400"><th className="py-2 pr-3">Name / details</th><th className="py-2 pr-3">Status</th><th className="py-2 text-right">Actions</th></tr></thead>
            <tbody>
              {paged.slice.length === 0 && <EmptyRow colSpan={3} text="No records match. Add one or clear filters." />}
              {paged.slice.map((r) => (
                <tr key={r.id} className="border-b border-slate-100">
                  <td className="py-2.5 pr-3"><p className="font-semibold text-slate-900">{r.cols[0]}</p><p className="text-[12px] text-slate-500">{r.cols.slice(1).join(' · ')}</p></td>
                  <td className="py-2.5 pr-3"><Badge tone={statusTone(r.active ? 'active' : 'inactive')}>{r.active ? 'Active' : 'Inactive'}</Badge></td>
                  <td className="py-2.5"><div className="flex justify-end gap-1">
                    <button type="button" aria-label="Move up" onClick={() => move(r.id, -1)} className={btnSmall}><ArrowUp className="h-3.5 w-3.5" /></button>
                    <button type="button" aria-label="Move down" onClick={() => move(r.id, 1)} className={btnSmall}><ArrowDown className="h-3.5 w-3.5" /></button>
                    <button type="button" onClick={() => openEdit(r.id)} className={btnSmall}><Pencil className="h-3.5 w-3.5" /> Edit</button>
                    <button type="button" onClick={() => setConfirmId(r.id)} className={btnSmall}><Power className="h-3.5 w-3.5" /> {r.active ? 'Deactivate' : 'Activate'}</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={paged.page} totalPages={paged.totalPages} onPage={paged.setPage} />
      </Card>

      <Modal open={modal !== null} title={`${modal === 'new' ? 'Add' : 'Edit'} ${tab.replace(/s$/, '')} (demo)`} onClose={() => setModal(null)}>
        <form onSubmit={save} className="space-y-3" noValidate>
          {formError && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-[13px] text-rose-700">{formError}</p>}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name (English) *"><input className={inputCls} value={form.name ?? ''} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field>
            <Field label="Name (বাংলা)"><input className={inputCls} value={form.nameBn ?? ''} onChange={(e) => setForm({ ...form, nameBn: e.target.value })} /></Field>
          </div>
          {tab !== 'classes' && tab !== 'topics' && (
            <Field label="Class *">
              <Select label="Class" value={form.classId ?? ''} onChange={(v) => { const cur = s.curricula.find((c) => c.classId === v); setForm({ ...form, classId: v, curriculumVersionId: cur?.id ?? '', subjectId: s.subjects.find((x) => x.curriculumVersionId === cur?.id)?.id ?? '' }) }}>
                {s.classes.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.nameBn})</option>)}
              </Select>
            </Field>
          )}
          {tab === 'curricula' && <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Year"><input type="number" className={inputCls} value={form.year ?? '2026'} onChange={(e) => setForm({ ...form, year: e.target.value })} /></Field>
              <Field label="Language / version"><Select label="Language" value={form.language ?? 'bn'} onChange={(v) => setForm({ ...form, language: v })}><option value="bn">Bangla</option><option value="en">English</option></Select></Field>
            </div>
          </>}
          {(tab === 'subjects' || tab === 'chapters') && (
            <Field label="Curriculum version *">
              <Select label="Curriculum" value={form.curriculumVersionId ?? ''} onChange={(v) => setForm({ ...form, curriculumVersionId: v, subjectId: s.subjects.find((x) => x.curriculumVersionId === v)?.id ?? form.subjectId })}>
                {curForClass(form.classId ?? '').map((c) => <option key={c.id} value={c.id}>{c.name} · {c.year} · {c.language}</option>)}
              </Select>
            </Field>
          )}
          {tab === 'subjects' && <Field label="Icon / image URL (optional)"><input className={inputCls} value={form.icon ?? ''} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="https://… or emoji" /></Field>}
          {(tab === 'chapters' || tab === 'topics') && tab === 'chapters' && (
            <Field label="Subject *"><Select label="Subject" value={form.subjectId ?? ''} onChange={(v) => setForm({ ...form, subjectId: v })}>{subsForCur(form.curriculumVersionId ?? '').map((x) => <option key={x.id} value={x.id}>{x.nameBn} ({x.name})</option>)}</Select></Field>
          )}
          {tab === 'topics' && (
            <Field label="Chapter *"><Select label="Chapter" value={form.chapterId ?? ''} onChange={(v) => setForm({ ...form, chapterId: v })}>{s.chapters.map((c) => <option key={c.id} value={c.id}>{c.nameBn} — {subName(c.subjectId)}</option>)}</Select></Field>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Order"><input type="number" className={inputCls} value={form.order ?? '1'} onChange={(e) => setForm({ ...form, order: e.target.value })} /></Field>
            {tab === 'chapters' && <Field label="Chapter number"><input type="number" className={inputCls} value={form.chapterNumber ?? form.order ?? '1'} onChange={(e) => setForm({ ...form, chapterNumber: e.target.value })} /></Field>}
          </div>
          {(tab === 'classes' || tab === 'subjects' || tab === 'chapters') && <Field label="Description"><textarea className={inputCls} rows={2} value={form.description ?? ''} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>}
          {tab === 'chapters' && <p className="text-[11px] text-slate-400">Topics are managed under the Topics tab after creating the chapter. Reorder with ↑ ↓ in the list.</p>}
          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={() => setModal(null)} className={btnSecondary}>বাতিল</button>
            <button type="submit" className={btnPrimary}>সংরক্ষণ করুন (demo)</button>
          </div>
        </form>
      </Modal>
      <Confirm open={confirmId !== null} message="Records already referenced by questions/exams will only be deactivated (never hard-deleted) in the backend stage. Continue in demo?" onCancel={() => setConfirmId(null)} onConfirm={() => confirmId && toggleActive(confirmId)} confirmLabel="Toggle active" />
    </div>
  )
}
