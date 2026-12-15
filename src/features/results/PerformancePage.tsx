import {
  AlertTriangle,
  BarChart3,
  CalendarDays,
  ClipboardList,
  Clock3,
  Lightbulb,
  Target,
  TrendingUp,
  Trophy,
} from 'lucide-react'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
import { ScoreBar, StatCard, subjectIconFor } from '../../components/studentViz'
import { usePageTitle } from '../../hooks/usePageTitle'
import {
  DEMO_CHAPTER_STATS,
  DEMO_EXAMS,
  DEMO_INSIGHTS,
  DEMO_SUBJECT_STATS,
  DEMO_WEEK_STUDY,
  demoExamPercent,
} from '../../mocks/demoHistoryData'
import { formatBanglaDate } from '../../utils/date'

const INSIGHT_ICONS = [Lightbulb, TrendingUp, AlertTriangle]

export default function PerformancePage() {
  usePageTitle('পারফরম্যান্স | প্রস্তুতি')

  const completed = DEMO_EXAMS.filter((exam) => exam.status === 'completed')
  const percents = completed
    .map((exam) => demoExamPercent(exam))
    .filter((value): value is number => value !== null)
  const average = percents.length
    ? Math.round(percents.reduce((sum, value) => sum + value, 0) / percents.length)
    : 0
  const weekMinutes = DEMO_WEEK_STUDY.reduce((sum, day) => sum + day.minutes, 0)
  const weekMax = Math.max(...DEMO_WEEK_STUDY.map((day) => day.minutes), 1)
  const bestSubject = DEMO_SUBJECT_STATS.reduce((best, current) =>
    current.averagePercent > best.averagePercent ? current : best,
  DEMO_SUBJECT_STATS[0])
  const weekAverage = DEMO_WEEK_STUDY.length
    ? Math.round(weekMinutes / DEMO_WEEK_STUDY.length)
    : 0
  const trendExams = [...completed].sort((a, b) => a.date.localeCompare(b.date))
  const trendPercents = trendExams.map((exam) => demoExamPercent(exam) ?? 0)
  const trendMin = trendPercents.length ? Math.min(...trendPercents) : 0
  const trendMax = trendPercents.length ? Math.max(...trendPercents) : 0
  const trendPad = Math.max(5, Math.round((trendMax - trendMin) * 0.2))
  const trendLow = trendMin - trendPad
  const trendHigh = trendMax + trendPad
  const trendWidth = 280
  const trendHeight = 96
  const trendPoints = trendPercents.map((percent, index) => {
    const x =
      trendPercents.length > 1
        ? 12 + (index * (trendWidth - 24)) / (trendPercents.length - 1)
        : trendWidth / 2
    const y =
      trendHigh > trendLow
        ? trendHeight - 10 - ((percent - trendLow) / (trendHigh - trendLow)) * (trendHeight - 20)
        : trendHeight / 2
    return { x, y, percent }
  })
  const trendLast = trendPoints[trendPoints.length - 1]

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">পারফরম্যান্স</p>
        <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
          প্রকৃত অগ্রগতির ছবি
        </h1>
        <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4F5B62]">
          ফলাফলের ওপর ভিত্তি করে বিষয়ভিত্তিক অগ্রগতি ও সাপ্তাহিক পড়ার সময়
          দেখানো হচ্ছে।
        </p>
      </div>

      <DemoPreviewBanner />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={Target} label="গড় স্কোর" value={`${average}%`} />
        <StatCard icon={ClipboardList} label="মোট পরীক্ষা" value={`${completed.length}টি`} />
        <StatCard
          icon={Clock3}
          label="এই সপ্তাহে পড়া"
          value={`${weekMinutes} মিনিট`}
          sublabel={`গড় ${weekAverage} মিনিট/দিন`}
        />
        <StatCard
          icon={Trophy}
          label="সেরা বিষয়"
          value={bestSubject ? `${bestSubject.subjectNameBn} (${bestSubject.averagePercent}%)` : '—'}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section
          aria-labelledby="subject-performance-heading"
          className="rounded-xl border border-[#DCE3E8] bg-white p-5 sm:p-6"
        >
          <h2
            id="subject-performance-heading"
            className="flex items-center gap-2 text-[16px] font-bold text-[#181C1F]"
          >
            <BarChart3 className="h-5 w-5 text-[#08749D]" />
            বিষয়ভিত্তিক গড় স্কোর

          </h2>
          <div className="mt-4 space-y-4">
            {DEMO_SUBJECT_STATS.map((stat) => {
              const SubjectIcon = subjectIconFor(stat.subjectName, stat.subjectNameBn)
              return (
                <div key={stat.subjectName} className="flex items-start gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
                    <SubjectIcon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[13px] font-medium text-[#181C1F]">
                        {stat.subjectNameBn}
                        <span className="ml-1 text-[12px] font-normal tabular-nums text-[#4F5B62]">
                          {stat.subjectName} · {stat.examsTaken}টি পরীক্ষা
                        </span>
                      </p>
                      <p className="shrink-0 text-[14px] font-bold tabular-nums text-[#08749D]">
                        {stat.averagePercent}%
                      </p>
                    </div>
                    <div className="mt-1.5">
                      <ScoreBar percent={stat.averagePercent} />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section
          aria-labelledby="weekly-study-heading"
          className="rounded-xl border border-[#DCE3E8] bg-white p-5 sm:p-6"
        >
          <h2
            id="weekly-study-heading"
            className="flex items-center gap-2 text-[16px] font-bold text-[#181C1F]"
          >
            <CalendarDays className="h-5 w-5 text-[#08749D]" />
            শেষ ৭ দিনের পড়া

          </h2>
          <div className="mt-5 flex h-40 items-end gap-2 sm:gap-3" role="img" aria-label={`শেষ ৭ দিনের পড়া: মোট ${weekMinutes} মিনিট, গড় ${weekAverage} মিনিট প্রতি দিন`}>
            {DEMO_WEEK_STUDY.map((day, index) => {
              const isToday = index === DEMO_WEEK_STUDY.length - 1
              return (
                <div
                  key={day.label}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-1.5"
                  title={`${day.label}${isToday ? ' (আজ)' : ''}: ${day.minutes} মিনিট`}
                >
                  <div
                    className={`relative w-full shrink-0 rounded-t-md ${isToday ? 'bg-[#005A7C]' : 'bg-[#08749D]'}`}
                    style={{ height: `${Math.max(8, Math.round((day.minutes / weekMax) * 72))}%` }}
                  >
                    <span
                      className={`absolute inset-x-0 top-1 text-center text-[10px] font-bold tabular-nums text-white`}
                      aria-hidden="true"
                    >
                      {day.minutes}
                    </span>
                  </div>
                  <span className={`text-[11px] ${isToday ? 'font-bold text-[#005A7C]' : 'text-[#4F5B62]'}`}>
                    {day.label}
                    {isToday && <span className="block text-[10px] font-semibold">আজ</span>}
                  </span>
                </div>
              )
            })}
          </div>
          <p className="mt-3 text-[12px] tabular-nums text-[#4F5B62]">
            মিনিটে · মোট {weekMinutes} মিনিট এই সপ্তাহে · গড় {weekAverage} মিনিট/দিন
          </p>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section
          aria-labelledby="score-trend-heading"
          className="rounded-xl border border-[#DCE3E8] bg-white p-5 sm:p-6"
        >
          <h2
            id="score-trend-heading"
            className="flex items-center gap-2 text-[16px] font-bold text-[#181C1F]"
          >
            <TrendingUp className="h-5 w-5 text-[#08749D]" />
            স্কোরের ধারা

          </h2>
          {trendPoints.length > 0 && trendLast ? (
            <>
              <svg
                viewBox={`0 0 ${trendWidth} ${trendHeight}`}
                className="mt-4 h-28 w-full"
                role="img"
                aria-label={`স্কোরের ধারা: সর্বনিম্ন ${trendMin}% থেকে সর্বোচ্চ ${trendMax}% স্কেলে অঙ্কিত, শেষ স্কোর ${trendLast.percent}%`}
              >
                <polyline
                  points={trendPoints.map((point) => `${point.x},${point.y}`).join(' ')}
                  fill="none"
                  stroke="#08749D"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {trendPoints.map((point, index) => (
                  <circle
                    key={trendExams[index]?.id ?? index}
                    cx={point.x}
                    cy={point.y}
                    r={index === trendPoints.length - 1 ? 4 : 2.5}
                    fill={index === trendPoints.length - 1 ? '#005A7C' : '#08749D'}
                  >
                    <title>
                      {trendExams[index]
                        ? `${trendExams[index].title} — ${formatBanglaDate(trendExams[index].date)}: ${point.percent}%`
                        : `${point.percent}%`}
                    </title>
                  </circle>
                ))}
                <text
                  x={Math.min(trendLast.x, trendWidth - 14)}
                  y={Math.max(10, trendLast.y - 8)}
                  textAnchor="end"
                  fontSize="11"
                  fontWeight="700"
                  fill="#005A7C"
                >
                  {trendLast.percent}%
                </text>
              </svg>
              <div className="flex justify-between text-[10px] tabular-nums text-[#4F5B62]" aria-hidden="true">
                {trendExams.map((exam) => (
                  <span key={exam.id}>{exam.date.slice(5)}</span>
                ))}
              </div>
            </>
          ) : (
            <p className="mt-4 text-[13px] text-[#4F5B62]">এখনো কোনো সম্পন্ন পরীক্ষা নেই।</p>
          )}
          <p className="mt-3 text-[12px] tabular-nums text-[#4F5B62]">
            প্রতিটি বিন্দু একটি পরীক্ষার শতকরা স্কোর (তারিখ অনুযায়ী) · সর্বনিম্ন {trendMin}% — সর্বোচ্চ {trendMax}%
          </p>
        </section>

        <section
          aria-labelledby="weak-chapters-heading"
          className="rounded-xl border border-[#DCE3E8] bg-white p-5 sm:p-6"
        >
          <h2
            id="weak-chapters-heading"
            className="flex items-center gap-2 text-[16px] font-bold text-[#181C1F]"
          >
            <AlertTriangle className="h-5 w-5 text-[#08749D]" />
            আরও অনুশীলন দরকার

          </h2>
          <div className="mt-4 space-y-4">
            {[...DEMO_CHAPTER_STATS]
              .sort((a, b) => a.percent - b.percent)
              .slice(0, 3)
              .map((stat) => (
                <div key={stat.chapterName}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-[13px] font-medium text-[#181C1F]">
                      {stat.chapterNameBn}
                      <span className="ml-1 text-[12px] font-normal text-[#4F5B62]">
                        {stat.subjectNameBn}
                      </span>
                    </p>
                    <p className="text-[13px] font-bold tabular-nums text-[#B83B58]">{stat.percent}%</p>
                  </div>
                  <div className="mt-1.5">
                    <ScoreBar percent={stat.percent} />
                  </div>
                </div>
              ))}
          </div>
          <p className="mt-3 text-[12px] text-[#4F5B62]">
            সবচেয়ে কম স্কোরের অধ্যায়গুলো সবার আগে অনুশীলন করুন।
          </p>
        </section>
      </div>

      <section
        aria-labelledby="insights-heading"
        className="rounded-xl border border-[#DCE3E8] bg-white p-5 sm:p-6"
      >
        <h2
          id="insights-heading"
          className="flex items-center gap-2 text-[16px] font-bold text-[#181C1F]"
        >
          <Lightbulb className="h-5 w-5 text-[#08749D]" />
          পর্যবেক্ষণ

        </h2>
        <ul className="mt-3 space-y-2.5">
          {DEMO_INSIGHTS.map((insight, index) => {
            const InsightIcon = INSIGHT_ICONS[index % INSIGHT_ICONS.length]
            return (
              <li key={insight} className="flex items-start gap-2.5 text-[13px] leading-6 text-[#4F5B62]">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
                  <InsightIcon className="h-4 w-4" />
                </span>
                <span>{insight}</span>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
