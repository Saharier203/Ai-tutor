import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  LayoutDashboard,
  PlayCircle,
  RotateCw,
  XCircle,
} from 'lucide-react'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
import EmptyStateCard from '../../components/EmptyStateCard'
import { usePageTitle } from '../../hooks/usePageTitle'
import { loadDemoExamResult } from '../../mocks/demoQuestionBank'
import { formatBanglaDate } from '../../utils/date'

function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#DCE3E8] bg-white p-4">
      <p className="text-[12px] font-medium text-[#4F5B62]">{label}</p>
      <p className="mt-1 text-[20px] font-bold leading-7 text-[#181C1F]">{value}</p>
    </div>
  )
}

export default function DemoExamResultPage() {
  usePageTitle('ডেমো ফলাফল | প্রস্তুতি')

  const result = loadDemoExamResult()

  if (!result) {
    return (
      <div className="mx-auto max-w-[760px] space-y-5 px-4 py-10 sm:px-6">
        <DemoPreviewBanner />
        <EmptyStateCard
          icon={ClipboardList}
          title="কোনো ডেমো ফলাফল নেই"
          description="আপনি এখনো কোনো ডেমো MCQ পরীক্ষা জমা দেননি। পরীক্ষা সাজিয়ে শুরু করলে এখানে ডেমো ফলাফল দেখা যাবে।"
          action={
            <Link to="/exams/new" className="primary-button h-11 px-4">
              <PlayCircle className="h-4 w-4" />
              পরীক্ষা সাজান
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[900px] space-y-5 px-4 py-6 sm:px-6 sm:py-8">
      <DemoPreviewBanner />

      <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 text-center sm:p-6">
        <p className="eyebrow">ডেমো ফলাফল</p>
        <p className="mt-2 text-[42px] font-bold leading-tight text-[#181C1F]">
          {result.percent}%
        </p>
        <p className="mt-1 text-[13px] text-[#4F5B62]">
          {result.subjectNameBn} · {result.chapterName}
          {result.topicName ? ` · ${result.topicName}` : ''}
        </p>
        <p className="mt-1 text-[12px] text-[#4F5B62]">
          জমা দেওয়া হয়েছে: {formatBanglaDate(result.submittedAt.slice(0, 10))} ·
          এটি ডেমো স্কোর, সংরক্ষিত বা অফিসিয়াল নয়।
        </p>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="সঠিক উত্তর" value={`${result.correct}টি`} />
        <StatTile label="ভুল উত্তর" value={`${result.incorrect}টি`} />
        <StatTile label="বাদ পড়া" value={`${result.skipped}টি`} />
        <StatTile label="সময় লাগা" value={formatClock(result.timeTakenSec)} />
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          to={`/exams/new?demoSubject=${encodeURIComponent(result.subjectName)}`}
          className="primary-button h-11 px-4"
        >
          <RotateCw className="h-4 w-4" />
          একই ধরনের পরীক্ষা আবার দিন
        </Link>
        <Link to="/exams/new" className="secondary-button h-11 px-4">
          নতুন পরীক্ষা সাজান
        </Link>
        <Link to="/dashboard" className="secondary-button h-11 px-4">
          <LayoutDashboard className="h-4 w-4" />
          ড্যাশবোর্ড
        </Link>
        <Link to="/answer-sheets" className="secondary-button h-11 px-4">
          উত্তরপত্র দেখুন
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <section aria-labelledby="review-heading" className="space-y-3">
        <h2 id="review-heading" className="text-[18px] font-bold text-[#181C1F]">
          প্রশ্নভিত্তিক রিভিউ
        </h2>
        {result.review.map((item, questionIndex) => (
          <article
            key={`${item.question}-${questionIndex}`}
            className="rounded-2xl border border-[#DCE3E8] bg-white p-4 sm:p-5"
          >
            <p className="text-[14px] font-semibold text-[#181C1F]">
              {questionIndex + 1}. {item.question}
            </p>
            <ul className="mt-2 space-y-1.5">
              {item.options.map((option, optionIndex) => {
                const isCorrect = optionIndex === item.correctIndex
                const isYours = optionIndex === item.yourIndex
                return (
                  <li
                    key={option}
                    className={`flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 text-[13px] ${
                      isCorrect
                        ? 'border-[#BFE3D2] bg-[#EFFAF6] text-[#14532D]'
                        : isYours
                          ? 'border-[#F0C7D0] bg-[#FFF7F8] text-[#8D2F46]'
                          : 'border-[#EEF1F4] bg-white text-[#4F5B62]'
                    }`}
                  >
                    {isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#157363]" />}
                    {isYours && !isCorrect && (
                      <XCircle className="h-4 w-4 shrink-0 text-[#B83B58]" />
                    )}
                    <span>{option}</span>
                    {isCorrect && (
                      <span className="rounded bg-[#DFF3E8] px-1.5 py-0.5 text-[11px] font-bold text-[#157363]">
                        সঠিক উত্তর
                      </span>
                    )}
                    {isYours && (
                      <span className="rounded bg-[#FDE3EA] px-1.5 py-0.5 text-[11px] font-bold text-[#B83B58]">
                        আপনার উত্তর
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
            <p className="mt-2 flex items-start gap-1.5 text-[12px] leading-5 text-[#4F5B62]">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#08749D]" />
              ব্যাখ্যা: {item.explanation}
            </p>
          </article>
        ))}
      </section>
    </div>
  )
}
