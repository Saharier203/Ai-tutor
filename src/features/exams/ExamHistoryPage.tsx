import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Clock, RotateCw } from 'lucide-react'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
import EmptyStateCard from '../../components/EmptyStateCard'
import { usePageTitle } from '../../hooks/usePageTitle'
import { DEMO_EXAMS, demoExamPercent } from '../../mocks/demoHistoryData'
import { formatBanglaDate } from '../../utils/date'

const PAGE_SIZE = 4
const selectClass =
  'w-full rounded-lg border border-[#DCE3E8] bg-white px-3 py-2.5 text-[13px] text-[#181C1F] outline-none focus:border-[#08749D]'

export default function ExamHistoryPage() {
  usePageTitle('পরীক্ষার ইতিহাস (ডেমো প্রিভিউ) | প্রস্তুতি')

  const [subjectFilter, setSubjectFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [monthFilter, setMonthFilter] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  const subjectOptions = [...new Set(DEMO_EXAMS.map((exam) => exam.subjectName))]

  const filtered = useMemo(
    () =>
      DEMO_EXAMS.filter((exam) => {
        if (subjectFilter !== 'all' && exam.subjectName !== subjectFilter) return false
        if (typeFilter !== 'all' && exam.type !== typeFilter) return false
        if (statusFilter !== 'all' && exam.status !== statusFilter) return false
        if (monthFilter !== '' && !exam.date.startsWith(monthFilter)) return false
        return true
      }),
    [subjectFilter, typeFilter, statusFilter, monthFilter],
  )

  const visible = filtered.slice(0, visibleCount)
  const hasActiveFilters =
    subjectFilter !== 'all' || typeFilter !== 'all' || statusFilter !== 'all' || monthFilter !== ''

  function resetFilters() {
    setSubjectFilter('all')
    setTypeFilter('all')
    setStatusFilter('all')
    setMonthFilter('')
    setVisibleCount(PAGE_SIZE)
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">পরীক্ষার ইতিহাস</p>
        <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
          আপনার পরীক্ষাগুলো এক জায়গায়
        </h1>
        <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4F5B62]">
          আগের সব ডেমো পরীক্ষার তালিকা, তারিখ ও অবস্থা এখানে দেখা যাচ্ছে।
        </p>
      </div>

      <DemoPreviewBanner />

      <section
        aria-label="পরীক্ষা ফিল্টার"
        className="grid gap-3 rounded-2xl border border-[#DCE3E8] bg-white p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4"
      >
        <label className="block">
          <span className="mb-1.5 block text-[12px] font-semibold text-[#181C1F]">বিষয়</span>
          <select
            className={selectClass}
            value={subjectFilter}
            onChange={(event) => {
              setSubjectFilter(event.target.value)
              setVisibleCount(PAGE_SIZE)
            }}
          >
            <option value="all">সব বিষয়</option>
            {subjectOptions.map((name) => (
              <option key={name} value={name}>
                {DEMO_EXAMS.find((exam) => exam.subjectName === name)?.subjectNameBn} ({name})
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[12px] font-semibold text-[#181C1F]">পরীক্ষার ধরন</span>
          <select
            className={selectClass}
            value={typeFilter}
            onChange={(event) => {
              setTypeFilter(event.target.value)
              setVisibleCount(PAGE_SIZE)
            }}
          >
            <option value="all">সব ধরন</option>
            <option value="mcq">MCQ</option>
            <option value="written">লিখিত</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[12px] font-semibold text-[#181C1F]">অবস্থা</span>
          <select
            className={selectClass}
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value)
              setVisibleCount(PAGE_SIZE)
            }}
          >
            <option value="all">সব অবস্থা</option>
            <option value="completed">সম্পন্ন</option>
            <option value="incomplete">অসম্পন্ন</option>
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-[12px] font-semibold text-[#181C1F]">মাস</span>
          <input
            type="month"
            className={selectClass}
            value={monthFilter}
            onChange={(event) => {
              setMonthFilter(event.target.value)
              setVisibleCount(PAGE_SIZE)
            }}
          />
        </label>
      </section>

      {filtered.length === 0 ? (
        <EmptyStateCard
          icon={RotateCw}
          title="কোনো ডেমো পরীক্ষা মিলছে না"
          description="নির্বাচিত ফিল্টারে কোনো ডেমো পরীক্ষা নেই। ফিল্টার বদলে আবার চেষ্টা করুন।"
          action={
            hasActiveFilters ? (
              <button type="button" onClick={resetFilters} className="secondary-button h-10 px-4">
                <RotateCw className="h-4 w-4" />
                ফিল্টার পরিষ্কার করুন
              </button>
            ) : undefined
          }
        />
      ) : (
        <>
          <p className="text-[12px] text-[#4F5B62]">
            {filtered.length}টি ডেমো পরীক্ষা পাওয়া গেছে
          </p>
          <div className="space-y-3">
            {visible.map((exam) => {
              const percent = demoExamPercent(exam)
              return (
                <article
                  key={exam.id}
                  className="rounded-2xl border border-[#DCE3E8] bg-white p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[15px] font-semibold text-[#181C1F] sm:text-[16px]">
                      {exam.title}
                    </h2>
                    <span className="rounded-md bg-[#FFF3D6] px-2 py-0.5 text-[11px] font-bold text-[#7A5B00]">
                      ডেমো
                    </span>
                    <span className="rounded-md bg-[#EFF7FC] px-2 py-0.5 text-[11px] font-bold text-[#005A7C]">
                      {exam.type === 'written' ? 'লিখিত' : 'MCQ'}
                    </span>
                    {exam.status === 'completed' ? (
                      <span className="rounded-md bg-[#EFFAF6] px-2 py-0.5 text-[11px] font-bold text-[#157363]">
                        সম্পন্ন
                      </span>
                    ) : (
                      <span className="rounded-md bg-[#FDF2F4] px-2 py-0.5 text-[11px] font-bold text-[#B83B58]">
                        অসম্পন্ন
                      </span>
                    )}
                  </div>

                  <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#4F5B62]">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {formatBanglaDate(exam.date)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {exam.durationMinutes} মিনিট
                    </span>
                    <span>
                      {exam.subjectNameBn} · {exam.subjectName}
                    </span>
                  </p>

                  {exam.status === 'completed' && percent !== null ? (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF1F4] pt-3">
                      <p className="text-[13px] text-[#4F5B62]">
                        স্কোর{' '}
                        <span className="font-bold text-[#181C1F]">
                          {exam.obtainedMarks}/{exam.totalMarks}
                        </span>{' '}
                        ({percent}%)
                        {exam.type === 'mcq' && exam.correctCount !== null
                          ? ` · সঠিক ${exam.correctCount}/${exam.totalQuestions}`
                          : exam.type === 'written'
                            ? ' · লিখিত উত্তরপত্র জমা দেওয়া হয়েছে (ডেমো)'
                            : ''}
                      </p>
                      <span className="flex flex-wrap gap-2">
                        <Link
                          to={`/exams/new?demoSubject=${encodeURIComponent(exam.subjectName)}`}
                          className="secondary-button h-9 px-3 text-[12px]"
                        >
                          <RotateCw className="h-3.5 w-3.5" />
                          আবার অনুশীলন
                        </Link>
                        <Link
                          to="/answer-sheets"
                          className="secondary-button h-9 px-3 text-[12px]"
                        >
                          উত্তরপত্র দেখুন
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </span>
                    </div>
                  ) : (
                    <p className="mt-3 border-t border-[#EEF1F4] pt-3 text-[13px] text-[#4F5B62]">
                      এই ডেমো পরীক্ষাটি জমা দেওয়া হয়নি, তাই এতে কোনো স্কোর নেই।
                    </p>
                  )}
                </article>
              )
            })}
          </div>

          {visibleCount < filtered.length && (
            <button
              type="button"
              onClick={() => setVisibleCount((value) => value + PAGE_SIZE)}
              className="secondary-button h-11 w-full px-4 sm:w-auto"
            >
              আরও ডেমো পরীক্ষা দেখুন ({filtered.length - visibleCount}টি বাকি)
            </button>
          )}
        </>
      )}
    </div>
  )
}
