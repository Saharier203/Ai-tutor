import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  LayoutDashboard,
  Lightbulb,
  Minus,
  MinusCircle,
  PlayCircle,
  RotateCw,
  Target,
  X,
  XCircle,
} from 'lucide-react'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
import EmptyStateCard from '../../components/EmptyStateCard'
import { ProgressRing, StatCard, SectionHeading, subjectIconFor } from '../../components/studentViz'
import { usePageTitle } from '../../hooks/usePageTitle'
import { loadDemoExamResult } from '../../mocks/demoQuestionBank'
import { formatBanglaDate } from '../../utils/date'

function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export default function DemoExamResultPage() {
  usePageTitle('ফলাফল | প্রস্তুতি')

  const result = loadDemoExamResult()

  if (!result) {
    return (
      <div className="mx-auto max-w-[760px] space-y-5 px-4 py-10 sm:px-6">
        <DemoPreviewBanner />
        <EmptyStateCard
          icon={ClipboardList}
          title="কোনো ফলাফল নেই"
          description="আপনি এখনো কোনো MCQ পরীক্ষা জমা দেননি। পরীক্ষা সাজিয়ে শুরু করলে এখানে ফলাফল দেখা যাবে।"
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

  const SubjectIcon = subjectIconFor(result.subjectName, result.subjectNameBn)
  const sharePercent = (count: number) =>
    result.totalQuestions > 0 ? `${Math.round((count / result.totalQuestions) * 100)}%` : undefined

  return (
    <div className="mx-auto max-w-[900px] space-y-5 px-4 py-6 sm:px-6 sm:py-8">
      <DemoPreviewBanner />

      <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
          <div className="flex flex-col items-center gap-1.5">
            <ProgressRing percent={result.percent} size={128} strokeWidth={10} label={`স্কোর ${result.percent}%`} />
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7A85]">স্কোর</p>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
                <SubjectIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="eyebrow">ফলাফল</p>
                <h1 className="truncate text-[18px] font-bold text-[#181C1F]">
                  {result.subjectNameBn} · {result.chapterName || 'পরীক্ষা'}
                  {result.topicName ? ` · ${result.topicName}` : ''}
                </h1>
              </div>
            </div>
            <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] tabular-nums text-[#4F5B62]">
              <span>জমা দেওয়া হয়েছে: {formatBanglaDate(result.submittedAt.slice(0, 10))}</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#08749D]" /> সময় লাগা: {formatClock(result.timeTakenSec)}
              </span>
            </p>
            <p className="mt-1 text-[12px] text-[#4F5B62]">এটি স্কোর, সংরক্ষিত বা অফিসিয়াল নয়।</p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <StatCard icon={Check} label="সঠিক উত্তর" value={`${result.correct}টি`} sublabel={sharePercent(result.correct)} />
              <StatCard icon={X} label="ভুল উত্তর" value={`${result.incorrect}টি`} sublabel={sharePercent(result.incorrect)} />
              <StatCard icon={Minus} label="বাদ পড়া" value={`${result.skipped}টি`} sublabel={sharePercent(result.skipped)} />
              <StatCard icon={Target} label="মোট নম্বর" value={`${result.totalQuestions}`} sublabel={`মোট ${result.totalQuestions}টি প্রশ্ন`} />
            </div>
          </div>
        </div>
      </section>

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

      <section aria-label="প্রশ্নভিত্তিক রিভিউ" className="space-y-3">
        <SectionHeading icon={ClipboardList} title="প্রশ্নভিত্তিক রিভিউ" />
        {result.review.map((item, questionIndex) => {
          const isItemCorrect = item.yourIndex !== null && item.yourIndex === item.correctIndex
          const isItemSkipped = item.yourIndex === null
          const itemStatusLabel = isItemCorrect ? 'সঠিক' : isItemSkipped ? 'বাদ পড়া' : 'ভুল'
          return (
          <article
            key={`${item.question}-${questionIndex}`}
            className="rounded-2xl border border-[#DCE3E8] bg-white p-4 sm:p-5"
          >
            <div className="flex items-start gap-2.5">
              {isItemCorrect ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#157363]" />
              ) : isItemSkipped ? (
                <MinusCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#6B7A85]" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B83B58]" />
              )}
              <p className="min-w-0 flex-1 text-[14px] font-semibold text-[#181C1F]">
                <span className="tabular-nums">প্রশ্ন {questionIndex + 1}:</span> {item.question}
              </p>
              <div className="flex shrink-0 flex-col items-end gap-0.5">
                <span className={`text-[18px] font-bold leading-6 tabular-nums ${isItemCorrect ? 'text-[#157363]' : isItemSkipped ? 'text-[#6B7A85]' : 'text-[#B83B58]'}`}>
                  {isItemCorrect ? '+1' : '0'}
                </span>
                <span className="text-[11px] tabular-nums text-[#6B7A85]">{itemStatusLabel} · নম্বর</span>
              </div>
            </div>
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
              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#08749D]" />
              ব্যাখ্যা: {item.explanation}
            </p>
          </article>
          )
        })}
      </section>
    </div>
  )
}
