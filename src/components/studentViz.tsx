import type { LucideIcon } from 'lucide-react'
import {
  Atom, BookOpen, Calculator, Code, Dna, FlaskConical, Globe, Landmark, Languages, Leaf, MonitorSmartphone, Sigma,
} from 'lucide-react'

/**
 * Shared visual primitives for student pages (dashboard redesign language):
 * brand tokens only (#08749D primary, #005A7C dark, #EFF7FC tint, #DCE3E8 lines,
 * #181C1F ink, #4F5B62 muted). Numbers are tabular; bars start at zero; rings
 * carry their value in the centre. Semantic colour only for score bands.
 */

export function scoreColor(percent: number): string {
  if (percent >= 75) return '#157363'
  if (percent >= 50) return '#08749D'
  return '#B7791F'
}

/** Meaningful per-subject icon — the shape carries the subject, colour stays on-brand. */
export function subjectIconFor(name: string, nameBn: string): LucideIcon {
  const key = `${name} ${nameBn}`.toLowerCase()
  if (key.includes('math') || key.includes('গণিত')) return Sigma
  if (key.includes('phys') || key.includes('পদার্থ')) return Atom
  if (key.includes('chem') || key.includes('রসায়ন')) return FlaskConical
  if (key.includes('bio') || key.includes('জীব')) return Dna
  if (key.includes('ict') || key.includes('তথ্য') || key.includes('আইসিটি')) return MonitorSmartphone
  if (key.includes('eng') || key.includes('ইংরেজি')) return Languages
  if (key.includes('bang') || key.includes('বাংলা')) return BookOpen
  if (key.includes('geo') || key.includes('ভূগোল')) return Globe
  if (key.includes('hist') || key.includes('ইতিহাস')) return Landmark
  if (key.includes('code') || key.includes('প্রোগ্রাম')) return Code
  if (key.includes('agri') || key.includes('কৃষি')) return Leaf
  if (key.includes('acc') || key.includes('হিসাব')) return Calculator
  return BookOpen
}

/** SVG progress ring with the value in its centre. */
export function ProgressRing({
  percent, size = 64, strokeWidth = 6, label,
}: {
  percent: number
  size?: number
  strokeWidth?: number
  label?: string
}) {
  const clamped = Math.max(0, Math.min(100, percent))
  const r = (size - strokeWidth) / 2
  const c = 2 * Math.PI * r
  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={label ?? `${Math.round(clamped)}%`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E3EDF3" strokeWidth={strokeWidth} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={scoreColor(clamped)} strokeWidth={strokeWidth}
          strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c - (clamped / 100) * c}
          className="transition-all duration-700"
        />
      </svg>
      <span className="absolute font-bold tabular-nums text-[#181C1F]" style={{ fontSize: size >= 64 ? 15 : 12 }}>
        {Math.round(clamped)}%
      </span>
    </span>
  )
}

/** Honest 0–100 horizontal bar, filled from zero, colour by score band. */
export function ScoreBar({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, percent))
  return (
    <span className="block h-2 overflow-hidden rounded-full bg-[#EDF1F5]" role="img" aria-label={`${Math.round(clamped)}%`}>
      <span
        className="block h-full rounded-full transition-all duration-700"
        style={{ width: `${clamped}%`, backgroundColor: scoreColor(clamped) }}
      />
    </span>
  )
}

/** Icon stat card: icon chip + uppercase micro-label + big tabular value + optional sublabel. */
export function StatCard({
  icon: Icon, label, value, sublabel,
}: {
  icon: LucideIcon
  label: string
  value: string
  sublabel?: string
}) {
  return (
    <div className="rounded-xl border border-[#DCE3E8] bg-white p-4">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
          <Icon className="h-4 w-4" />
        </span>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7A85]">{label}</p>
      </div>
      <p className="mt-2 truncate text-[20px] font-bold leading-7 tabular-nums text-[#181C1F]" title={value}>{value}</p>
      {sublabel && <p className="mt-0.5 text-[12px] tabular-nums text-[#4F5B62]">{sublabel}</p>}
    </div>
  )
}

/** Consistent section heading: icon · title · optional right-side action. */
export function SectionHeading({
  icon: Icon, title, sub, action,
}: {
  icon: LucideIcon
  title: string
  sub?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="flex items-center gap-2 text-[18px] font-bold text-[#181C1F]">
          <Icon className="h-5 w-5 text-[#08749D]" />
          {title}
        </h2>
        {sub && <p className="mt-1 text-[13px] text-[#4F5B62]">{sub}</p>}
      </div>
      {action}
    </div>
  )
}
