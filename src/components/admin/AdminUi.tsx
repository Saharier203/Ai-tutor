import { useState, type ReactNode } from 'react'
import { Search, X } from 'lucide-react'

export function Badge({ children, tone = 'slate' }: { children: ReactNode; tone?: 'slate' | 'green' | 'amber' | 'red' | 'blue' | 'violet' }) {
  const tones: Record<string, string> = {
    slate: 'bg-[#EFF3F7] text-[#3D4A54] border-[#DCE3E8]',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    red: 'bg-rose-50 text-rose-700 border-rose-200',
    blue: 'bg-[#EFF7FC] text-[#08749D] border-[#BFE0EF]',
    violet: 'bg-[#EFF7FC] text-[#06678D] border-[#BFE0EF]',
  }
  return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${tones[tone]}`}>{children}</span>
}
export function statusTone(s: string): 'green' | 'amber' | 'red' | 'slate' | 'blue' | 'violet' {
  if (['published', 'approved', 'active', 'successful', 'completed', 'resolved', 'sent'].includes(s)) return 'green'
  if (['pending', 'draft', 'scheduled', 'queued', 'processing', 'open'].includes(s)) return 'amber'
  if (['archived', 'inactive', 'failed', 'rejected', 'suspended', 'refunded', 'closed'].includes(s)) return 'red'
  if (['needs_review', 'needs_resubmission'].includes(s)) return 'violet'
  return 'blue'
}
export function Card({ title, children, action }: { title?: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="rounded-2xl border border-[#DCE3E8] bg-white shadow-sm">
      {title && <div className="flex items-center justify-between gap-3 border-b border-[#EDF1F5] px-4 py-3"><h2 className="text-[14px] font-bold text-[#181C1F]">{title}</h2>{action}</div>}
      <div className="p-4">{children}</div>
    </section>
  )
}
export function PageHeader({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><h1 className="text-[22px] font-bold text-[#181C1F]">{title}</h1>{description && <p className="mt-0.5 text-[13px] text-[#6B7A85]">{description}</p>}</div>
      {action}
    </div>
  )
}
/** Kept for compatibility with existing pages; renders nothing (labels removed by owner request). */
export function DemoNotice(_props: { children?: ReactNode }) {
  return null
}
export function Modal({ open, title, onClose, children, wide }: { open: boolean; title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-xl sm:rounded-2xl ${wide ? 'max-w-3xl' : 'max-w-xl'}`}>
        <div className="sticky top-0 flex items-center justify-between border-b border-[#EDF1F5] bg-white px-4 py-3">
          <h2 className="text-[15px] font-bold text-[#181C1F]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="বন্ধ করুন" className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B7A85] hover:bg-[#EFF3F7]"><X className="h-4 w-4" /></button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  )
}
export function Confirm({ open, message, onCancel, onConfirm, confirmLabel = 'নিশ্চিত করুন' }: { open: boolean; message: string; onCancel: () => void; onConfirm: () => void; confirmLabel?: string }) {
  return (
    <Modal open={open} title="নিশ্চিতকরণ" onClose={onCancel}>
      <p className="text-[14px] leading-6 text-[#3D4A54]">{message}</p>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="rounded-lg border border-[#C9D4DC] px-3 py-2 text-[13px] font-semibold">বাতিল</button>
        <button type="button" onClick={onConfirm} className="rounded-lg bg-rose-600 px-3 py-2 text-[13px] font-semibold text-white hover:bg-rose-700">{confirmLabel}</button>
      </div>
    </Modal>
  )
}
export function Field({ label, children, error }: { label: string; children: ReactNode; error?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[12px] font-semibold text-[#4F5B62]">{label}</span>
      {children}
      {error && <span className="mt-1 block text-[12px] text-rose-600">{error}</span>}
    </label>
  )
}
export const inputCls = 'w-full rounded-lg border border-[#C9D4DC] bg-white px-3 py-2 text-[13px] text-[#181C1F] placeholder:text-[#93A1AC] focus:border-[#08749D] focus:outline-none'
export const btnPrimary = 'inline-flex items-center gap-1.5 rounded-lg bg-[#08749D] px-3 py-2 text-[13px] font-semibold text-white hover:bg-[#06678D] disabled:opacity-50'
export const btnSecondary = 'inline-flex items-center gap-1.5 rounded-lg border border-[#C9D4DC] bg-white px-3 py-2 text-[13px] font-semibold text-[#3D4A54] hover:border-[#08749D] hover:text-[#08749D]'
export const btnDanger = 'inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-2 text-[13px] font-semibold text-rose-700 hover:bg-rose-50'
export const btnSmall = 'inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-semibold text-[#08749D] hover:bg-[#EFF7FC]'

export function SearchBox({ value, onChange, placeholder = 'খুঁজুন…' }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#93A1AC]" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={`${inputCls} pl-8`} />
    </div>
  )
}
export function Select({ value, onChange, children, label }: { value: string; onChange: (v: string) => void; children: ReactNode; label?: string }) {
  return <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls}>{children}</select>
}
export function Pagination({ page, totalPages, onPage }: { page: number; totalPages: number; onPage: (p: number) => void }) {
  if (totalPages <= 1) return null
  return (
    <div className="flex items-center justify-end gap-2 pt-3 text-[12px] text-[#4F5B62]">
      <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} className="rounded-md border border-[#DCE3E8] px-2 py-1 font-semibold disabled:opacity-40">আগের</button>
      <span>পৃষ্ঠা {page} / {totalPages}</span>
      <button type="button" disabled={page >= totalPages} onClick={() => onPage(page + 1)} className="rounded-md border border-[#DCE3E8] px-2 py-1 font-semibold disabled:opacity-40">পরের</button>
    </div>
  )
}
export function usePaged<T>(items: T[], pageSize = 8) {
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const safePage = Math.min(page, totalPages)
  return { page: safePage, setPage, totalPages, slice: items.slice((safePage - 1) * pageSize, safePage * pageSize) }
}
export function EmptyRow({ colSpan, text }: { colSpan: number; text: string }) {
  return <tr><td colSpan={colSpan} className="px-3 py-8 text-center text-[13px] text-[#93A1AC]">{text}</td></tr>
}
export function BarList({ items, max }: { items: { label: string; value: number; display?: string }[]; max?: number }) {
  const m = max ?? Math.max(1, ...items.map((i) => i.value))
  return (
    <ul className="space-y-2">
      {items.map((i) => (
        <li key={i.label} className="grid grid-cols-[110px_1fr_64px] items-center gap-2 text-[12px]">
          <span className="truncate text-[#4F5B62]">{i.label}</span>
          <span className="h-2.5 overflow-hidden rounded-full bg-[#EFF3F7]"><span className="block h-full rounded-full bg-[#08749D]" style={{ width: `${Math.round((i.value / m) * 100)}%` }} /></span>
          <span className="text-right font-semibold text-[#3D4A54]">{i.display ?? i.value}</span>
        </li>
      ))}
    </ul>
  )
}
export function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url)
}
