import { Link } from 'react-router-dom'
import { ArrowRight, RotateCw } from 'lucide-react'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
import { usePageTitle } from '../../hooks/usePageTitle'
import { DEMO_EXAMS, demoExamPercent } from '../../mocks/demoHistoryData'
import { formatBanglaDate } from '../../utils/date'

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#DCE3E8] bg-white p-4">
      <p className="text-[12px] font-medium text-[#4F5B62]">{label}</p>
      <p className="mt-1 text-[20px] font-bold leading-7 text-[#181C1F]">{value}</p>
    </div>
  )
}

export default function ResultsPage() {
  usePageTitle('ফলাফল (ডেমো প্রিভিউ) | প্রস্তুতি')

  const completed = DEMO_EXAMS.filter((exam) => exam.status === 'completed')
  const percents = completed
    .map((exam) => demoExamPercent(exam))
    .filter((value): value is number => value !== null)
  const average = percents.length
    ? Math.round(percents.reduce((sum, value) => sum + value, 0) / percents.length)
    : 0
  const best = percents.length ? Math.max(...percents) : 0
  const correctTotal = completed.reduce((sum, exam) => sum + (exam.correctCount ?? 0), 0)
  const questionTotal = completed.reduce((sum, exam) => sum + exam.totalQuestions, 0)

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">ফলাফল</p>
        <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
          পরীক্ষার ফলাফল ও বিশ্লেষণ
        </h1>
        <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4F5B62]">
          ডেমো পরীক্ষাগুলোর স্কোর ও সারসংক্ষেপ এখানে দেখানো হচ্ছে।
        </p>
      </div>

      <DemoPreviewBanner />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="মোট পরীক্ষা" value={`${completed.length}টি`} />
        <StatTile label="গড় স্কোর" value={`${average}%`} />
        <StatTile label="সেরা স্কোর" value={`${best}%`} />
        <StatTile
          label="সঠিক উত্তর"
          value={`${correctTotal}/${questionTotal}`}
        />
      </div>

      <div className="space-y-3">
        {completed.map((exam) => {
          const percent = demoExamPercent(exam) ?? 0
          return (
            <article
              key={exam.id}
              className="rounded-2xl border border-[#DCE3E8] bg-white p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-[#181C1F]">
                    {exam.title}
                    <span className="rounded-md bg-[#FFF3D6] px-2 py-0.5 text-[11px] font-bold text-[#7A5B00]">
                      ডেমো
                    </span>
                    <span className="rounded-md bg-[#EFF7FC] px-2 py-0.5 text-[11px] font-bold text-[#005A7C]">
                      {exam.type === 'written' ? 'লিখিত' : 'MCQ'}
                    </span>
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[#4F5B62]">
                    {formatBanglaDate(exam.date)} · {exam.subjectNameBn}
                  </p>
                </div>
                <p className="text-[18px] font-bold text-[#181C1F]">
                  {exam.obtainedMarks}/{exam.totalMarks}
                  <span className="ml-1 text-[13px] font-semibold text-[#08749D]">
                    {percent}%
                  </span>
                </p>
              </div>
              <div
                className="mt-3 h-2 overflow-hidden rounded-full bg-[#EEF1F4]"
                role="progressbar"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${exam.title} স্কোর`}
              >
                <div
                  className="h-full rounded-full bg-[#08749D]"
                  style={{ width: `${percent}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-[12px] text-[#4F5B62]">
                  সঠিক {exam.correctCount}/{exam.totalQuestions}টি প্রশ্ন
                </p>
                <span className="flex flex-wrap items-center gap-3">
                  <Link
                    to={
                      exam.type === 'written'
                        ? `/exams/written?subject=${encodeURIComponent(exam.subjectName)}`
                        : `/exams/new?demoSubject=${encodeURIComponent(exam.subjectName)}`
                    }
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#08749D] hover:text-[#026AA1]"
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    আবার অনুশীলন
                  </Link>
                  <Link
                    to="/answer-sheets"
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#08749D] hover:text-[#026AA1]"
                  >
                    উত্তরপত্র দেখুন
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </span>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
