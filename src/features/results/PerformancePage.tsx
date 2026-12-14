import { Lightbulb } from 'lucide-react'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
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

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#DCE3E8] bg-white p-4">
      <p className="text-[12px] font-medium text-[#4F5B62]">{label}</p>
      <p className="mt-1 text-[20px] font-bold leading-7 text-[#181C1F]">{value}</p>
    </div>
  )
}

export default function PerformancePage() {
  usePageTitle('পারফরম্যান্স (ডেমো প্রিভিউ) | প্রস্তুতি')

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

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">পারফরম্যান্স</p>
        <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
          প্রকৃত অগ্রগতির ছবি
        </h1>
        <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4F5B62]">
          ডেমো ফলাফলের ওপর ভিত্তি করে বিষয়ভিত্তিক অগ্রগতি ও সাপ্তাহিক পড়ার সময়
          দেখানো হচ্ছে।
        </p>
      </div>

      <DemoPreviewBanner />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="গড় স্কোর" value={`${average}%`} />
        <StatTile label="মোট পরীক্ষা" value={`${completed.length}টি`} />
        <StatTile label="এই সপ্তাহে পড়া" value={`${weekMinutes} মিনিট`} />
        <StatTile
          label="সেরা বিষয়"
          value={bestSubject ? `${bestSubject.subjectNameBn} (${bestSubject.averagePercent}%)` : '—'}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section
          aria-labelledby="subject-performance-heading"
          className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6"
        >
          <h2
            id="subject-performance-heading"
            className="flex items-center gap-2 text-[16px] font-bold text-[#181C1F]"
          >
            বিষয়ভিত্তিক গড় স্কোর
            <span className="rounded-md bg-[#FFF3D6] px-2 py-0.5 text-[11px] font-bold text-[#7A5B00]">
              ডেমো
            </span>
          </h2>
          <div className="mt-4 space-y-4">
            {DEMO_SUBJECT_STATS.map((stat) => (
              <div key={stat.subjectName}>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[13px] font-medium text-[#181C1F]">
                    {stat.subjectNameBn}
                    <span className="ml-1 text-[12px] font-normal text-[#4F5B62]">
                      {stat.subjectName} · {stat.examsTaken}টি পরীক্ষা
                    </span>
                  </p>
                  <p className="text-[13px] font-bold text-[#08749D]">
                    {stat.averagePercent}%
                  </p>
                </div>
                <div
                  className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#EEF1F4]"
                  role="progressbar"
                  aria-valuenow={stat.averagePercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${stat.subjectNameBn} গড় স্কোর`}
                >
                  <div
                    className="h-full rounded-full bg-[#08749D]"
                    style={{ width: `${stat.averagePercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="weekly-study-heading"
          className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6"
        >
          <h2
            id="weekly-study-heading"
            className="flex items-center gap-2 text-[16px] font-bold text-[#181C1F]"
          >
            শেষ ৭ দিনের পড়া
            <span className="rounded-md bg-[#FFF3D6] px-2 py-0.5 text-[11px] font-bold text-[#7A5B00]">
              ডেমো
            </span>
          </h2>
          <div className="mt-5 flex h-36 items-end gap-2 sm:gap-3">
            {DEMO_WEEK_STUDY.map((day) => (
              <div
                key={day.label}
                className="flex flex-1 flex-col items-center justify-end gap-1.5"
                title={`${day.label}: ${day.minutes} মিনিট`}
              >
                <span className="text-[11px] font-semibold text-[#4F5B62]">
                  {day.minutes}
                </span>
                <div
                  className="w-full rounded-t-md bg-[#08749D]"
                  style={{ height: `${Math.max(8, Math.round((day.minutes / weekMax) * 100))}%` }}
                />
                <span className="text-[11px] text-[#4F5B62]">{day.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[12px] text-[#4F5B62]">
            মিনিটে · মোট {weekMinutes} মিনিট এই সপ্তাহে
          </p>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section
          aria-labelledby="score-trend-heading"
          className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6"
        >
          <h2
            id="score-trend-heading"
            className="flex items-center gap-2 text-[16px] font-bold text-[#181C1F]"
          >
            স্কোরের ধারা
            <span className="rounded-md bg-[#FFF3D6] px-2 py-0.5 text-[11px] font-bold text-[#7A5B00]">
              ডেমো
            </span>
          </h2>
          <div className="mt-5 flex h-36 items-end gap-2 sm:gap-3">
            {[...completed]
              .sort((a, b) => a.date.localeCompare(b.date))
              .map((exam) => {
                const percent = demoExamPercent(exam) ?? 0
                return (
                  <div
                    key={exam.id}
                    className="flex flex-1 flex-col items-center justify-end gap-1.5"
                    title={`${exam.title} — ${formatBanglaDate(exam.date)}`}
                  >
                    <span className="text-[11px] font-semibold text-[#4F5B62]">{percent}%</span>
                    <div
                      className="w-full rounded-t-md bg-[#08749D]"
                      style={{ height: `${Math.max(8, percent)}%` }}
                    />
                    <span className="text-[10px] text-[#4F5B62]">{exam.date.slice(5)}</span>
                  </div>
                )
              })}
          </div>
          <p className="mt-3 text-[12px] text-[#4F5B62]">
            প্রতিটি কলাম একটি ডেমো পরীক্ষার শতকরা স্কোর (তারিখ অনুযায়ী)।
          </p>
        </section>

        <section
          aria-labelledby="weak-chapters-heading"
          className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6"
        >
          <h2
            id="weak-chapters-heading"
            className="flex items-center gap-2 text-[16px] font-bold text-[#181C1F]"
          >
            আরও অনুশীলন দরকার
            <span className="rounded-md bg-[#FFF3D6] px-2 py-0.5 text-[11px] font-bold text-[#7A5B00]">
              ডেমো
            </span>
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
                    <p className="text-[13px] font-bold text-[#B83B58]">{stat.percent}%</p>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#EEF1F4]">
                    <div
                      className={`h-full rounded-full ${stat.percent < 60 ? 'bg-[#E5A100]' : 'bg-[#08749D]'}`}
                      style={{ width: `${stat.percent}%` }}
                    />
                  </div>
                </div>
              ))}
          </div>
          <p className="mt-3 text-[12px] text-[#4F5B62]">
            সবচেয়ে কম স্কোরের অধ্যায়গুলো সবার আগে অনুশীলন করুন (ডেমো বিশ্লেষণ)।
          </p>
        </section>
      </div>

      <section
        aria-labelledby="insights-heading"
        className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6"
      >
        <h2
          id="insights-heading"
          className="flex items-center gap-2 text-[16px] font-bold text-[#181C1F]"
        >
          <Lightbulb className="h-5 w-5 text-[#08749D]" />
          পর্যবেক্ষণ
          <span className="rounded-md bg-[#FFF3D6] px-2 py-0.5 text-[11px] font-bold text-[#7A5B00]">
            ডেমো
          </span>
        </h2>
        <ul className="mt-3 space-y-2">
          {DEMO_INSIGHTS.map((insight) => (
            <li key={insight} className="flex items-start gap-2 text-[13px] leading-6 text-[#4F5B62]">
              <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#08749D]" />
              {insight}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
