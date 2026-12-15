import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2, ClipboardList, RotateCw, Target, Trophy } from 'lucide-react'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
import { ProgressRing, ScoreBar, StatCard, subjectIconFor } from '../../components/studentViz'
import { usePageTitle } from '../../hooks/usePageTitle'
import { DEMO_EXAMS, demoExamPercent } from '../../mocks/demoHistoryData'
import { formatBanglaDate } from '../../utils/date'

export default function ResultsPage() {
  usePageTitle('ফলাফল | প্রস্তুতি')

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
          পরীক্ষাগুলোর স্কোর ও সারসংক্ষেপ এখানে দেখানো হচ্ছে।
        </p>
      </div>

      <DemoPreviewBanner />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon={ClipboardList} label="মোট পরীক্ষা" value={`${completed.length}টি`} />
        <StatCard icon={Target} label="গড় স্কোর" value={`${average}%`} />
        <StatCard icon={Trophy} label="সেরা স্কোর" value={`${best}%`} />
        <StatCard
          icon={CheckCircle2}
          label="সঠিক উত্তর"
          value={`${correctTotal}/${questionTotal}`}
        />
      </div>

      <div className="flex items-center gap-4 rounded-xl border border-[#DCE3E8] bg-white p-4">
        <ProgressRing percent={average} size={72} label={`গড় স্কোর ${average}%`} />
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7A85]">গড় স্কোর</p>
          <p className="mt-1 text-[14px] leading-6 text-[#4F5B62]">
            সম্পন্ন {completed.length}টি পরীক্ষার সামগ্রিক গড় — সেরা স্কোর{' '}
            <span className="font-bold tabular-nums text-[#181C1F]">{best}%</span>
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {completed.map((exam) => {
          const percent = demoExamPercent(exam) ?? 0
          const SubjectIcon = subjectIconFor(exam.subjectName, exam.subjectNameBn)
          return (
            <article
              key={exam.id}
              className="rounded-xl border border-[#DCE3E8] bg-white p-4 transition-colors hover:border-[#B9CFDE] sm:p-5"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
                  <SubjectIcon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-[#181C1F]">
                    {exam.title}

                    <span className="rounded-md bg-[#EFF7FC] px-2 py-0.5 text-[11px] font-bold text-[#005A7C]">
                      {exam.type === 'written' ? 'লিখিত' : 'MCQ'}
                    </span>
                  </h2>
                  <p className="mt-0.5 text-[12px] tabular-nums text-[#4F5B62]">
                    {formatBanglaDate(exam.date)} · {exam.subjectNameBn}
                  </p>
                </div>
                <p className="shrink-0 text-right text-[20px] font-bold leading-7 tabular-nums text-[#181C1F]">
                  {exam.obtainedMarks}/{exam.totalMarks}
                  <span className="ml-1 block text-[13px] font-semibold tabular-nums text-[#08749D] sm:ml-2 sm:inline">
                    {percent}%
                  </span>
                </p>
              </div>
              <div className="mt-3">
                <ScoreBar percent={percent} />
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-[12px] tabular-nums text-[#4F5B62]">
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
