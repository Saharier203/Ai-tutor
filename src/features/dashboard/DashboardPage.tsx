import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Atom,
  BarChart3,
  BookOpen,
  BookOpenCheck,
  Bookmark,
  Calculator,
  CalendarDays,
  ClipboardList,
  Code,
  Dna,
  FlaskConical,
  Globe,
  GraduationCap,
  Info,
  Landmark,
  Languages,
  Layers,
  Leaf,
  Loader2,
  MonitorSmartphone,
  PlayCircle,
  RotateCw,
  Sigma,
  Target,
  Timer,
  TrendingDown,
  UserRound,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
import EmptyStateCard from '../../components/EmptyStateCard'
import {
  DEMO_EXAMS,
  DEMO_SUBJECT_STATS,
  DEMO_WEEK_STUDY,
  demoExamPercent,
} from '../../mocks/demoHistoryData'
import { getDailyStudyLabel } from '../../mocks/onboardingOptions'
import { DEMO_BOOKS } from '../../mocks/demoLearningData'
import { readJson } from '../../utils/storage'
import { useAuth } from '../../app/AuthProvider'
import { usePageTitle } from '../../hooks/usePageTitle'
import {
  listChapters,
  listClasses,
  listCurriculumVersions,
  listSubjects,
} from '../../services/curriculumService'
import type {
  ClassRecord,
  CurriculumVersionRecord,
  SubjectRecord,
} from '../../types/profile'

function StatTile({ label, value, sublabel, icon: Icon }: { label: string; value: string; sublabel?: string; icon: LucideIcon }) {
  return (
    <div className="rounded-xl border border-[#DCE3E8] bg-[#F7F9FD] p-4">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-[#08749D] ring-1 ring-[#DCE3E8]">
          <Icon className="h-4 w-4" />
        </span>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7A85]">{label}</p>
      </div>
      <p className="mt-2 truncate text-[16px] font-bold leading-6 text-[#181C1F]" title={value}>{value}</p>
      {sublabel && <p className="mt-0.5 text-[12px] tabular-nums text-[#4F5B62]">{sublabel}</p>}
    </div>
  )
}

/** Meaningful per-subject icon (shape carries the subject, colour stays on-brand). */
function subjectIcon(subject: SubjectRecord): LucideIcon {
  const key = `${subject.name} ${subject.nameBn}`.toLowerCase()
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

function scoreColor(percent: number): string {
  if (percent >= 75) return '#157363'
  if (percent >= 50) return '#08749D'
  return '#B7791F'
}

/** SVG progress ring with centred value. Colour is semantic (score bands). */
function ProgressRing({ percent, size = 64, strokeWidth = 6, label }: { percent: number; size?: number; strokeWidth?: number; label?: string }) {
  const clamped = Math.max(0, Math.min(100, percent))
  const r = (size - strokeWidth) / 2
  const c = 2 * Math.PI * r
  const color = scoreColor(clamped)
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }} role="img" aria-label={label ?? `${clamped}%`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E3EDF3" strokeWidth={strokeWidth} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (clamped / 100) * c} className="transition-all duration-700"
        />
      </svg>
      <span className="absolute text-[13px] font-bold tabular-nums text-[#181C1F]">{Math.round(clamped)}%</span>
    </span>
  )
}

/** Horizontal bar (0-100 scale, fills from zero — honest proportions). */
function ScoreBar({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, percent))
  return (
    <span className="block h-2 overflow-hidden rounded-full bg-[#EDF1F5]" role="img" aria-label={`${Math.round(clamped)}%`}>
      <span className="block h-full rounded-full transition-all duration-700" style={{ width: `${clamped}%`, backgroundColor: scoreColor(clamped) }} />
    </span>
  )
}

export default function DashboardPage() {
  usePageTitle('ড্যাশবোর্ড | প্রস্তুতি')

  const { user } = useAuth()
  const [classes, setClasses] = useState<ClassRecord[]>([])
  const [versions, setVersions] = useState<CurriculumVersionRecord[]>([])
  const [subjects, setSubjects] = useState<SubjectRecord[]>([])
  const [chapterCounts, setChapterCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const classId = user?.onboarding.classId
  const curriculumVersionId = user?.onboarding.curriculumVersionId

  useEffect(() => {
    if (!classId || !curriculumVersionId) {
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError('')

    Promise.all([
      listClasses(),
      listCurriculumVersions(classId),
      listSubjects(classId, curriculumVersionId),
    ])
      .then(([classPage, versionPage, subjectPage]) => {
        if (cancelled) return
        setClasses(classPage.items)
        setVersions(versionPage.items)
        setSubjects(subjectPage.items)
      })
      .catch(() => {
        if (cancelled) return
        setError('শিক্ষাক্রমের তথ্য লোড করা যায়নি। আবার চেষ্টা করুন।')
      })
      .finally(() => {
        if (cancelled) return
        setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [classId, curriculumVersionId, reloadKey])

  // Chapter counts per subject (real curriculum data) for the subject cards.
  useEffect(() => {
    if (subjects.length === 0) return
    let cancelled = false
    Promise.allSettled(subjects.map((subject) => listChapters(subject.id)))
      .then((results) => {
        if (cancelled) return
        const counts: Record<string, number> = {}
        results.forEach((result, index) => {
          if (result.status === 'fulfilled') counts[subjects[index].id] = result.value.total
        })
        setChapterCounts(counts)
      })
    return () => {
      cancelled = true
    }
  }, [subjects])

  if (!user) return null

  const classLabel = classes.find((item) => item.id === user.onboarding.classId)
  const versionLabel = versions.find(
    (item) => item.id === user.onboarding.curriculumVersionId,
  )
  const joined = new Date(user.createdAt).toLocaleDateString('bn-BD', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const classValue = classLabel
    ? classLabel.nameBn || classLabel.name
    : !classId
      ? 'নির্ধারণ করা হয়নি'
      : loading
        ? 'লোড হচ্ছে...'
        : 'পাওয়া যায়নি'
  const versionValue = versionLabel
    ? versionLabel.nameBn || versionLabel.name
    : !curriculumVersionId
      ? 'নির্ধারণ করা হয়নি'
      : loading
        ? 'লোড হচ্ছে...'
        : 'পাওয়া যায়নি'

  const examDaysLeft = user.onboarding.examDate
    ? Math.ceil((new Date(user.onboarding.examDate).getTime() - Date.now()) / 86_400_000)
    : null
  const weekTotalMinutes = DEMO_WEEK_STUDY.reduce((sum, day) => sum + day.minutes, 0)
  const dailyGoal = user.onboarding.dailyMinutes ?? 0
  const weekGoalMinutes = dailyGoal * 7
  const weekPercent = weekGoalMinutes > 0 ? Math.round((weekTotalMinutes / weekGoalMinutes) * 100) : 0
  const avgScore = Math.round(
    DEMO_SUBJECT_STATS.reduce((sum, stat) => sum + stat.averagePercent, 0) / DEMO_SUBJECT_STATS.length,
  )
  const weakestStat = DEMO_SUBJECT_STATS.reduce((weakest, current) =>
    current.averagePercent < weakest.averagePercent ? current : weakest,
  DEMO_SUBJECT_STATS[0])
  const recentExams = [...DEMO_EXAMS]
    .filter((exam) => exam.status === 'completed')
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)
  const bookmarkCount = (() => {
    try { return (readJson<string[]>('demo-learning:bookmarks') ?? []).length } catch { return 0 }
  })()
  const inProgressCount = (() => {
    try {
      const progress = readJson<Record<string, number>>('demo-learning:progress') ?? {}
      return Object.values(progress).filter((v) => v > 0 && v < 100).length
    } catch { return 0 }
  })()

  return (
    <div className="space-y-6">
      {!user.onboarding.completed && (
        <section className="flex flex-col gap-3 rounded-2xl border border-[#D5E6EF] bg-[#EFF7FC] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#08749D]" />
            <div>
              <p className="text-[14px] font-semibold text-[#181C1F]">
                আপনার প্রস্তুতি এখনো সাজানো হয়নি
              </p>
              <p className="mt-0.5 text-[13px] leading-5 text-[#4F5B62]">
                ক্লাস ও শিক্ষাক্রম বেছে নিলে আপনার বিষয়গুলো দেখা যাবে। আপাতত
                ড্যাশবোর্ড ও অন্যান্য পাতা ঘুরে দেখতে পারেন।
              </p>
            </div>
          </div>
          <Link to="/onboarding" className="primary-button h-11 w-fit shrink-0 px-4">
            প্রস্তুতি সাজান
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      )}

      <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="eyebrow">স্বাগতম</p>
            <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
              {user.name}
            </h1>
            <p className="mt-1 text-[13px] leading-6 text-[#4F5B62]">
              {user.email} · যোগদান {joined}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/exams/new" className="primary-button h-11 w-fit px-5">
              <PlayCircle className="h-5 w-5" />
              নতুন পরীক্ষা শুরু করুন
            </Link>
            <Link to="/profile" className="secondary-button h-11 w-fit px-4">
              <UserRound className="h-4 w-4" />
              প্রোফাইল দেখুন
            </Link>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile icon={GraduationCap} label="শ্রেণি" value={classValue} sublabel={versionValue === 'পাওয়া যায়নি' || versionValue === 'নির্ধারণ করা হয়নি' ? undefined : versionValue} />
          <StatTile
            icon={Layers}
            label="বিষয়"
            value={loading ? 'লোড হচ্ছে...' : `${subjects.length}টি`}
            sublabel={subjects.length > 0 ? `${Object.values(chapterCounts).reduce((a, b) => a + b, 0) || '—'}টি অধ্যায় মোট` : undefined}
          />
          <StatTile
            icon={Target}
            label="লক্ষ্য পরীক্ষা"
            value={
              user.onboarding.examName
                ? `${user.onboarding.examName} ${user.onboarding.examYear ?? ''}`
                : 'নির্ধারিত হয়নি'
            }
            sublabel={examDaysLeft !== null && examDaysLeft >= 0 ? `আর ${examDaysLeft} দিন বাকি` : examDaysLeft !== null ? 'পরীক্ষার তারিখ পার হয়েছে' : undefined}
          />
          <StatTile
            icon={Timer}
            label="দৈনিক লক্ষ্য"
            value={
              user.onboarding.dailyMinutes
                ? getDailyStudyLabel(user.onboarding.dailyMinutes)
                : 'নির্ধারিত হয়নি'
            }
            sublabel={dailyGoal > 0 ? `এই সপ্তাহে ${weekTotalMinutes} মিনিট · লক্ষ্যের ${weekPercent}%` : undefined}
          />
        </div>
      </section>

      <section aria-labelledby="subjects-heading">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 id="subjects-heading" className="text-[20px] font-bold text-[#181C1F]">
              আপনার বিষয়গুলো
            </h2>
            <p className="mt-1 text-[13px] text-[#4F5B62]">
              নির্বাচিত শ্রেণি ও শিক্ষাক্রম অনুযায়ী পাওয়া বিষয়।
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-3">
            <Link
              to="/subjects"
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#08749D] hover:text-[#026AA1]"
            >
              সব বিষয় দেখুন
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <BookOpen className="h-5 w-5 shrink-0 text-[#08749D]" />
          </span>
        </div>

        {loading ? (
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-[#DCE3E8] bg-white p-5 text-[13px] text-[#4F5B62]">
            <Loader2 className="h-4 w-4 animate-spin" />
            বিষয় লোড হচ্ছে...
          </div>
        ) : error ? (
          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-[#F0C7D0] bg-[#FFF7F8] p-5 text-[13px] text-[#8D2F46] sm:flex-row sm:items-center sm:justify-between">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="secondary-button h-10 w-fit shrink-0 px-4"
            >
              <RotateCw className="h-4 w-4" />
              আবার চেষ্টা করুন
            </button>
          </div>
        ) : subjects.length > 0 ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.map((subject) => {
              const Icon = subjectIcon(subject)
              const stat = DEMO_SUBJECT_STATS.find((s) => s.subjectNameBn === subject.nameBn || s.subjectName === subject.name)
              const chapters = chapterCounts[subject.id]
              return (
                <Link
                  key={subject.id}
                  to={`/subjects/${subject.id}`}
                  className="group rounded-xl border border-[#DCE3E8] bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-[#A9CADB] hover:shadow-[0_6px_16px_rgba(24,28,31,0.06)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#93A1AC] transition-all group-hover:translate-x-0.5 group-hover:text-[#08749D]" />
                  </div>
                  <p className="mt-3 text-[15px] font-bold leading-6 text-[#181C1F]">
                    {subject.nameBn || subject.name}
                  </p>
                  <p className="text-[12px] text-[#4F5B62]">{subject.name}</p>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#EDF1F5] pt-3 text-[12px] text-[#4F5B62]">
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Layers className="h-3.5 w-3.5 text-[#08749D]" />
                      {chapters === undefined ? '— অধ্যায়' : `${chapters}টি অধ্যায়`}
                    </span>
                    {stat && (
                      <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums" style={{ color: scoreColor(stat.averagePercent) }}>
                        গড় {stat.averagePercent}%
                      </span>
                    )}
                  </div>
                  {stat && (
                    <div className="mt-2">
                      <ScoreBar percent={stat.averagePercent} />
                    </div>
                  )}
                </Link>
              )
            })}
          </div>
        ) : (
          <div className="mt-4">
            <EmptyStateCard
              icon={BookOpen}
              title="এখনো কোনো বিষয় যোগ করা হয়নি"
              description={
                classId && curriculumVersionId
                  ? 'এই শ্রেণি ও শিক্ষাক্রমের জন্য প্রশাসন এখনো কোনো বিষয় যোগ করেনি। বিষয় যোগ হলে এখানে দেখা যাবে।'
                  : 'ক্লাস ও শিক্ষাক্রম নির্বাচন করলে আপনার বিষয়গুলো এখানে দেখা যাবে।'
              }
            />
          </div>
        )}
      </section>

      <section aria-labelledby="reading-heading" className="flex flex-col gap-4 rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
            <BookOpenCheck className="h-6 w-6" />
          </span>
          <div>
            <h2 id="reading-heading" className="text-[17px] font-bold text-[#181C1F]">বই পড়ুন</h2>
            <p className="mt-1 max-w-[420px] text-[13px] leading-5 text-[#4F5B62]">
              বিষয় অনুযায়ী বই ও নোট পড়ুন, বুকমার্ক করুন আর পড়ার অগ্রগতি ধরে রাখুন।
            </p>
            <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] tabular-nums text-[#4F5B62]">
              <span className="inline-flex items-center gap-1.5"><BookOpen className="h-3.5 w-3.5 text-[#08749D]" />{DEMO_BOOKS.length}টি বই</span>
              <span className="inline-flex items-center gap-1.5"><Bookmark className="h-3.5 w-3.5 text-[#08749D]" />{bookmarkCount}টি বুকমার্ক</span>
              <span className="inline-flex items-center gap-1.5"><Timer className="h-3.5 w-3.5 text-[#08749D]" />{inProgressCount}টি চলমান</span>
            </p>
          </div>
        </div>
        <Link to="/learning" className="primary-button h-11 w-fit shrink-0 px-5">
          <BookOpen className="h-4 w-4" />
          বইয়ে যান
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <section aria-labelledby="weekly-heading" className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="weekly-heading" className="flex items-center gap-2 text-[17px] font-bold text-[#181C1F]">
              <Timer className="h-5 w-5 text-[#08749D]" />
              সাপ্তাহিক পড়াশোনা
            </h2>
            <p className="mt-1 text-[13px] text-[#4F5B62]">প্রতিদিন কত মিনিট পড়লেন</p>
          </div>
          <div className="text-right">
            <p className="text-[22px] font-bold leading-7 tabular-nums text-[#181C1F]">{weekTotalMinutes}<span className="text-[13px] font-semibold text-[#6B7A85]"> মিনিট</span></p>
            <p className="text-[12px] tabular-nums text-[#4F5B62]">
              গড়ে {Math.round(weekTotalMinutes / DEMO_WEEK_STUDY.length)} মিনিট/দিন
              {dailyGoal > 0 && <> · লক্ষ্যের <span className="font-bold text-[#08749D]">{weekPercent}%</span></>}
            </p>
          </div>
        </div>
        <div className="relative mt-6">
          {dailyGoal > 0 && weekGoalMinutes > 0 && (
            <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[#B7791F]" style={{ bottom: `${Math.min(100, (dailyGoal / Math.max(...DEMO_WEEK_STUDY.map((d) => d.minutes))) * 100)}%` }} aria-hidden="true" />
          )}
          <div className="flex h-36 items-end gap-2 sm:gap-3" role="img" aria-label={`সাপ্তাহিক মোট ${weekTotalMinutes} মিনিট`}>
            {DEMO_WEEK_STUDY.map((day, index) => {
              const maxMinutes = Math.max(...DEMO_WEEK_STUDY.map((d) => d.minutes), 1)
              const heightPct = Math.max(6, (day.minutes / maxMinutes) * 100)
              const isToday = index === DEMO_WEEK_STUDY.length - 1
              return (
                <div key={day.label} className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
                  <span className={`text-[11px] font-semibold tabular-nums ${isToday ? 'text-[#08749D]' : 'text-[#6B7A85]'}`}>{day.minutes}</span>
                  <div className="flex h-28 w-full items-end">
                    <div
                      className={`w-full rounded-t-md transition-all duration-700 ${isToday ? 'bg-[#08749D]' : 'bg-[#B9D9EA]'}`}
                      style={{ height: `${heightPct}%` }}
                      title={`${day.label}: ${day.minutes} মিনিট`}
                    />
                  </div>
                  <span className={`text-[11px] ${isToday ? 'font-bold text-[#08749D]' : 'text-[#6B7A85]'}`}>{day.label}</span>
                </div>
              )
            })}
          </div>
          {dailyGoal > 0 && (
            <p className="mt-3 flex items-center gap-2 text-[12px] text-[#4F5B62]">
              <span className="inline-block h-0 w-6 border-t border-dashed border-[#B7791F]" aria-hidden="true" />
              দৈনিক লক্ষ্য: <span className="font-semibold tabular-nums text-[#181C1F]">{dailyGoal} মিনিট</span>
            </p>
          )}
        </div>
      </section>

      <DemoPreviewBanner />

      <div className="grid gap-5 lg:grid-cols-2">
        <section aria-labelledby="recent-heading">
          <h2 id="recent-heading" className="flex items-center gap-2 text-[20px] font-bold text-[#181C1F]">
            সাম্প্রতিক পরীক্ষা
            
          </h2>
          <div className="mt-3 space-y-3">
            {recentExams.map((exam) => {
              const percent = demoExamPercent(exam) ?? 0
              return (
                <div
                  key={exam.id}
                  className="flex items-center gap-4 rounded-xl border border-[#DCE3E8] bg-white p-4"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold text-[#181C1F]">{exam.title}</p>
                    <p className="mt-1 text-[12px] tabular-nums text-[#4F5B62]">
                      {exam.subjectNameBn} · {exam.date} · {exam.durationMinutes} মিনিট
                    </p>
                    <p className="mt-0.5 text-[12px] tabular-nums text-[#4F5B62]">
                      স্কোর <span className="font-semibold text-[#181C1F]">{exam.obtainedMarks}/{exam.totalMarks}</span>
                      {exam.correctCount !== null && <> · সঠিক {exam.correctCount}/{exam.totalQuestions}</>}
                    </p>
                  </div>
                  <ProgressRing percent={percent} label={`স্কোর ${percent}%`} />
                </div>
              )
            })}
            <Link to="/exams/history" className="secondary-button h-11 w-fit px-4">
              <ClipboardList className="h-4 w-4" />
              পরীক্ষার ইতিহাস দেখুন
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <section aria-labelledby="progress-heading">
          <h2 id="progress-heading" className="flex items-center gap-2 text-[20px] font-bold text-[#181C1F]">
            অগ্রগতি ও পারফরম্যান্স
            
          </h2>
          <div className="mt-3 rounded-xl border border-[#DCE3E8] bg-white p-4">
            <div className="flex items-center gap-4">
              <ProgressRing percent={avgScore} size={72} strokeWidth={7} label={`গড় স্কোর ${avgScore}%`} />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7A85]">গড় স্কোর · সব বিষয়</p>
                <p className="mt-1 text-[13px] leading-5 text-[#4F5B62]">
                  মোট <span className="font-semibold tabular-nums text-[#181C1F]">{DEMO_SUBJECT_STATS.reduce((n, s) => n + s.examsTaken, 0)}টি</span> পরীক্ষার ভিত্তিতে
                </p>
              </div>
            </div>
            <ul className="mt-4 space-y-3">
              {DEMO_SUBJECT_STATS.map((stat) => (
                <li key={stat.subjectName}>
                  <div className="flex items-baseline justify-between gap-3 text-[13px]">
                    <span className="truncate font-medium text-[#181C1F]">{stat.subjectNameBn}</span>
                    <span className="shrink-0 tabular-nums text-[#4F5B62]">
                      <span className="font-bold" style={{ color: scoreColor(stat.averagePercent) }}>{stat.averagePercent}%</span>
                      {' '}· {stat.examsTaken}টি পরীক্ষা
                    </span>
                  </div>
                  <div className="mt-1.5">
                    <ScoreBar percent={stat.averagePercent} />
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex items-start gap-2 rounded-lg bg-[#FBF6EC] px-3 py-2.5 text-[13px] leading-5 text-[#6B5A1E]">
              <TrendingDown className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                সবচেয়ে দুর্বল: <span className="font-bold text-[#181C1F]">{weakestStat.subjectNameBn}</span> ({weakestStat.averagePercent}%) — এই বিষয়ে আরও অনুশীলন করুন।
              </span>
            </p>
            <Link to="/performance" className="secondary-button mt-3 h-11 w-fit px-4">
              <BarChart3 className="h-4 w-4" />
              পারফরম্যান্স দেখুন
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>

      {user.onboarding.examDate && (
        <section className="flex items-start gap-3 rounded-xl border border-[#D5E6EF] bg-[#EFF7FC] p-4">
          <CalendarDays className="mt-0.5 h-5 w-5 shrink-0 text-[#08749D]" />
          <div>
            <p className="text-[13px] font-semibold text-[#08749D]">লক্ষ্য পরীক্ষার তারিখ</p>
            <p className="mt-0.5 text-[13px] text-[#4F5B62]">{user.onboarding.examDate}</p>
          </div>
        </section>
      )}
    </div>
  )
}
