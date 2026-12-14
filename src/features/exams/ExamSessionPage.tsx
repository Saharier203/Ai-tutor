import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  Flag,
  Send,
  X,
} from 'lucide-react'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
import { usePageTitle } from '../../hooks/usePageTitle'
import {
  DEMO_QUESTION_BANK,
  saveDemoExamResult,
  type DemoExamResult,
} from '../../mocks/demoQuestionBank'

function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export default function ExamSessionPage() {
  usePageTitle('পরীক্ষা চলছে (ডেমো) | প্রস্তুতি')

  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const subjectName = searchParams.get('subject') ?? 'Mathematics'
  const subjectBn = searchParams.get('subjectBn') ?? subjectName
  const chapterName = searchParams.get('chapter') ?? ''
  const chapterBn = searchParams.get('chapterBn') ?? chapterName
  const topicName = searchParams.get('topic')
  const requestedCount = Number(searchParams.get('count') ?? 10)

  const questions = useMemo(() => {
    const bank = DEMO_QUESTION_BANK[subjectName] ?? DEMO_QUESTION_BANK.Mathematics
    const wanted = Number.isFinite(requestedCount) && requestedCount > 0 ? requestedCount : bank.length
    return bank.slice(0, Math.min(wanted, bank.length))
  }, [subjectName, requestedCount])

  const total = questions.length
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null))
  const [marked, setMarked] = useState<boolean[]>(() => questions.map(() => false))
  const [timeLeft, setTimeLeft] = useState(total * 60)
  const [modal, setModal] = useState<'submit' | 'exit' | null>(null)
  const submittedRef = useRef(false)
  const startedAtRef = useRef(Date.now())

  const answeredCount = answers.filter((value) => value !== null).length
  const markedCount = marked.filter(Boolean).length

  function doSubmit() {
    if (submittedRef.current) return
    submittedRef.current = true

    let correct = 0
    let incorrect = 0
    let skipped = 0
    const review = questions.map((question, index) => {
      const yourIndex = answers[index]
      if (yourIndex === null) skipped += 1
      else if (yourIndex === question.correctIndex) correct += 1
      else incorrect += 1
      return {
        question: question.question,
        options: question.options,
        correctIndex: question.correctIndex,
        yourIndex,
        explanation: question.explanation,
      }
    })

    const result: DemoExamResult = {
      subjectName,
      subjectNameBn: subjectBn,
      chapterName,
      topicName,
      totalQuestions: total,
      correct,
      incorrect,
      skipped,
      percent: total > 0 ? Math.round((correct / total) * 100) : 0,
      timeTakenSec: Math.max(0, Math.round((Date.now() - startedAtRef.current) / 1000)),
      submittedAt: new Date().toISOString(),
      review,
    }
    saveDemoExamResult(result)
    navigate('/exams/session/result', { replace: true })
  }

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft((previous) => Math.max(0, previous - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (timeLeft === 0 && !submittedRef.current) doSubmit()
    // doSubmit reads latest answers via closure at submit time; timer expiry
    // is the only trigger here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft])

  const question = questions[current]
  const selected = answers[current] ?? null
  const lowTime = timeLeft < 60

  function paletteButtonClass(index: number): string {
    const isAnswered = answers[index] !== null
    const isMarked = marked[index]
    const isCurrent = index === current
    if (isAnswered) {
      return `bg-[#157363] text-white border-[#157363] ${isCurrent ? 'ring-2 ring-[#08749D] ring-offset-1' : ''} ${isMarked ? 'ring-2 ring-[#E5A100] ring-offset-1' : ''}`
    }
    return `bg-white text-[#181C1F] border-[#DCE3E8] ${isCurrent ? 'ring-2 ring-[#08749D]' : ''} ${isMarked ? 'border-[#E5A100] bg-[#FFF8E6]' : ''}`
  }

  function renderPalette(compact: boolean) {
    return (
      <div className={compact ? 'flex gap-1.5 overflow-x-auto pb-1' : 'flex flex-wrap gap-1.5'}>
        {questions.map((item, index) => (
          <button
            key={`${item.question}-${index}`}
            type="button"
            onClick={() => setCurrent(index)}
            aria-label={`প্রশ্ন ${index + 1}`}
            aria-current={index === current}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-[13px] font-semibold transition-colors ${paletteButtonClass(index)}`}
          >
            {index + 1}
          </button>
        ))}
      </div>
    )
  }

  if (!question) {
    return (
      <div className="mx-auto max-w-[760px] px-4 py-10 text-center text-[14px] text-[#4F5B62]">
        এই বিষয়ের কোনো ডেমো প্রশ্ন পাওয়া যায়নি। সেটআপ থেকে আবার চেষ্টা করুন।
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F7F9FD]">
      <header className="sticky top-0 z-40 border-b border-[#DCE3E8] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1100px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={() => setModal('exit')}
            className="flex items-center gap-1.5 rounded-lg border border-[#DCE3E8] px-3 py-2 text-[12px] font-semibold text-[#4F5B62] transition-colors hover:border-[#F0C7D0] hover:text-[#B83B58]"
          >
            <X className="h-4 w-4" />
            বেরিয়ে যান
          </button>
          <div className="min-w-0 text-center">
            <p className="truncate text-[13px] font-bold text-[#181C1F] sm:text-[14px]">
              {subjectBn} — {chapterBn || 'ডেমো পরীক্ষা'}
            </p>
            <p className="text-[11px] text-[#4F5B62]">
              প্রশ্ন {current + 1}/{total} · উত্তর দেওয়া হয়েছে {answeredCount}টি
            </p>
          </div>
          <span
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] font-bold tabular-nums ${
              lowTime ? 'bg-[#FDF2F4] text-[#B83B58]' : 'bg-[#EFF7FC] text-[#005A7C]'
            }`}
            aria-label={`অবশিষ্ট সময় ${formatClock(timeLeft)}`}
          >
            <Clock className="h-4 w-4" />
            {formatClock(timeLeft)}
          </span>
        </div>
        <div className="h-1.5 bg-[#EEF1F4]">
          <div
            className="h-full bg-[#157363] transition-all"
            style={{ width: `${total > 0 ? Math.round((answeredCount / total) * 100) : 0}%` }}
          />
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] space-y-4 px-4 py-5 sm:px-6">
        <DemoPreviewBanner />

        {/* Mobile palette */}
        <div className="lg:hidden">
          <p className="mb-1.5 text-[12px] font-semibold text-[#4F5B62]">প্রশ্ন প্যালেট</p>
          {renderPalette(true)}
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[1fr_300px]">
          <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[18px] font-bold leading-7 text-[#181C1F] sm:text-[20px]">
                প্রশ্ন {current + 1}: {question.question}
              </h1>
              {marked[current] && (
                <span className="rounded-md bg-[#FFF3D6] px-2 py-0.5 text-[11px] font-bold text-[#7A5B00]">
                  রিভিউয়ের জন্য চিহ্নিত
                </span>
              )}
            </div>
            {topicName && (
              <p className="mt-1 text-[12px] text-[#4F5B62]">টপিক: {topicName}</p>
            )}

            <div className="mt-4 space-y-2.5" role="radiogroup" aria-label="উত্তরের বিকল্পসমূহ">
              {question.options.map((option, optionIndex) => {
                const isSelected = selected === optionIndex
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() =>
                      setAnswers((previous) => {
                        const next = [...previous]
                        next[current] = optionIndex
                        return next
                      })
                    }
                    className={`flex w-full items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-[14px] transition-colors ${
                      isSelected
                        ? 'border-[#08749D] bg-[#EFF7FC] font-semibold text-[#005A7C]'
                        : 'border-[#DCE3E8] bg-white text-[#181C1F] hover:border-[#A9CADB]'
                    }`}
                  >
                    {isSelected && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#08749D]" />}
                    <span>
                      {String.fromCharCode(65 + optionIndex)}. {option}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF1F4] pt-4">
              <button
                type="button"
                disabled={current === 0}
                onClick={() => setCurrent((value) => Math.max(0, value - 1))}
                className="secondary-button h-11 px-4 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                আগের প্রশ্ন
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setMarked((previous) => {
                      const next = [...previous]
                      next[current] = !next[current]
                      return next
                    })
                  }
                  aria-pressed={marked[current]}
                  className={`flex h-11 items-center gap-1.5 rounded-lg border px-3 text-[12px] font-semibold transition-colors ${
                    marked[current]
                      ? 'border-[#E5A100] bg-[#FFF8E6] text-[#7A5B00]'
                      : 'border-[#DCE3E8] text-[#4F5B62] hover:border-[#A9CADB] hover:text-[#08749D]'
                  }`}
                >
                  <Flag className={`h-4 w-4 ${marked[current] ? 'fill-[#E5A100] text-[#E5A100]' : ''}`} />
                  রিভিউয়ের জন্য চিহ্নিত করুন
                </button>
                <button
                  type="button"
                  disabled={selected === null}
                  onClick={() =>
                    setAnswers((previous) => {
                      const next = [...previous]
                      next[current] = null
                      return next
                    })
                  }
                  className="secondary-button h-11 px-3 disabled:opacity-40"
                >
                  <Eraser className="h-4 w-4" />
                  উত্তর মুছুন
                </button>
                {current < total - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrent((value) => Math.min(total - 1, value + 1))}
                    className="primary-button h-11 px-4"
                  >
                    পরের প্রশ্ন
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setModal('submit')}
                    className="primary-button h-11 px-4"
                  >
                    <Send className="h-4 w-4" />
                    পরীক্ষা জমা দিন
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Desktop palette */}
          <aside className="hidden rounded-2xl border border-[#DCE3E8] bg-white p-4 lg:block">
            <h2 className="text-[13px] font-bold text-[#181C1F]">প্রশ্ন প্যালেট</h2>
            <div className="mt-3">{renderPalette(false)}</div>
            <ul className="mt-4 space-y-1.5 text-[12px] text-[#4F5B62]">
              <li className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded bg-[#157363]" /> উত্তর দেওয়া হয়েছে ({answeredCount})
              </li>
              <li className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded border border-[#DCE3E8] bg-white" /> উত্তর বাকি ({total - answeredCount})
              </li>
              <li className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded border border-[#E5A100] bg-[#FFF8E6]" /> রিভিউয়ের জন্য চিহ্নিত ({markedCount})
              </li>
            </ul>
            <button
              type="button"
              onClick={() => setModal('submit')}
              className="primary-button mt-4 h-11 w-full px-4"
            >
              <Send className="h-4 w-4" />
              পরীক্ষা জমা দিন
            </button>
          </aside>
        </div>

        {/* Mobile submit shortcut */}
        <button
          type="button"
          onClick={() => setModal('submit')}
          className="primary-button h-12 w-full px-4 lg:hidden"
        >
          <Send className="h-4 w-4" />
          পরীক্ষা জমা দিন
        </button>
      </main>

      {modal !== null && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label={modal === 'submit' ? 'জমা দেওয়ার নিশ্চিতকরণ' : 'বেরিয়ে যাওয়ার নিশ্চিতকরণ'}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-5 sm:p-6">
            {modal === 'submit' ? (
              <>
                <h2 className="text-[17px] font-bold text-[#181C1F]">পরীক্ষা জমা দেবেন?</h2>
                <ul className="mt-3 space-y-1.5 text-[13px] text-[#4F5B62]">
                  <li>উত্তর দেওয়া হয়েছে: {answeredCount}টি</li>
                  <li>উত্তর বাকি: {total - answeredCount}টি</li>
                  <li>রিভিউয়ের জন্য চিহ্নিত: {markedCount}টি</li>
                </ul>
                <p className="mt-2 text-[12px] text-[#4F5B62]">
                  এটি ডেমো স্কোর; কোথাও সংরক্ষিত হবে না।
                </p>
                <div className="mt-5 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="secondary-button h-11 flex-1 px-4"
                  >
                    আরও দেখুন
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setModal(null)
                      doSubmit()
                    }}
                    className="primary-button h-11 flex-1 px-4"
                  >
                    জমা দিন
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-[17px] font-bold text-[#181C1F]">পরীক্ষা থেকে বেরিয়ে যাবেন?</h2>
                <p className="mt-2 text-[13px] leading-6 text-[#4F5B62]">
                  আপনার উত্তর সংরক্ষিত হবে না (ডেমো পরীক্ষা)। বেরিয়ে গেলে সেটআপ
                  পাতায় ফিরে যাবেন।
                </p>
                <div className="mt-5 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="secondary-button h-11 flex-1 px-4"
                  >
                    থাকুন
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/exams/new')}
                    className="primary-button h-11 flex-1 px-4"
                  >
                    বেরিয়ে যান
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
