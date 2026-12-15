import { useState } from 'react'
import { CheckCircle2, ChevronDown, Image as ImageIcon, Info, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
import { ProgressRing, subjectIconFor } from '../../components/studentViz'
import { usePageTitle } from '../../hooks/usePageTitle'
import {
  DEMO_EXAMS,
  DEMO_QUESTIONS_BY_SUBJECT,
  demoExamPercent,
} from '../../mocks/demoHistoryData'
import { formatBanglaDate } from '../../utils/date'

export default function AnswerSheetsPage() {
  usePageTitle('উত্তরপত্র | প্রস্তুতি')

  const completed = DEMO_EXAMS.filter((exam) => exam.status === 'completed')
  const incomplete = DEMO_EXAMS.filter((exam) => exam.status !== 'completed')
  const [openExamId, setOpenExamId] = useState<string | null>(completed[0]?.id ?? null)

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">উত্তরপত্র</p>
        <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
          জমা দেওয়া উত্তরপত্র দেখুন
        </h1>
        <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4F5B62]">
          পরীক্ষার উত্তরপত্র খুললে প্রশ্নভিত্তিক সঠিক ও আপনার উত্তর এবং
          ব্যাখ্যা দেখা যাবে।
        </p>
      </div>

      <DemoPreviewBanner />

      <div className="space-y-3">
        {completed.map((exam) => {
          const isOpen = openExamId === exam.id
          const questions = DEMO_QUESTIONS_BY_SUBJECT[exam.subjectName] ?? []
          const percent = demoExamPercent(exam)
          const SubjectIcon = subjectIconFor(exam.subjectName, exam.subjectNameBn)
          return (
            <section
              key={exam.id}
              className="rounded-xl border border-[#DCE3E8] bg-white"
            >
              <button
                type="button"
                onClick={() => setOpenExamId(isOpen ? null : exam.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-[#F7F9FD] sm:p-5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
                  <SubjectIcon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-[#181C1F]">
                    {exam.title}

                  </span>
                  <span className="mt-0.5 block text-[12px] tabular-nums text-[#4F5B62]">
                    {formatBanglaDate(exam.date)} · স্কোর {exam.obtainedMarks}/
                    {exam.totalMarks}
                    {percent !== null ? (
                      <>
                        {' '}(
                        <span className="font-bold text-[#181C1F]">{percent}%</span>)
                      </>
                    ) : null}
                  </span>
                </span>
                {percent !== null && (
                  <ProgressRing percent={percent} size={48} label={`${exam.title} স্কোর ${percent}%`} />
                )}
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-[#4F5B62] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {isOpen && (
                <div className="space-y-4 border-t border-[#EEF1F4] px-4 py-4 sm:px-5">
                  {exam.type === 'written' ? (
                    <div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        {[1, 2, 3].map((index) => (
                          <div
                            key={index}
                            className="flex h-28 flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#A9CADB] bg-[#F7F9FD] text-[#4F5B62]"
                          >
                            <ImageIcon className="h-6 w-6 text-[#08749D]" />
                            <span className="text-[12px] font-medium">
                              নমুনা উত্তরপত্র ছবি {index}
                            </span>
                            
                          </div>
                        ))}
                      </div>
                      <p className="mt-3 text-[13px] leading-6 text-[#4F5B62]">
                        লিখিত উত্তরপত্রের নমুনা ছবি। মূল্যায়নের নম্বর ও
                        মতামত{' '}
                        <Link to="/performance" className="font-semibold text-[#08749D] hover:text-[#026AA1]">
                          পারফরম্যান্স পাতায়
                        </Link>{' '}
                        দেখানো হয়েছে।
                      </p>
                    </div>
                  ) : (
                    <>
                  {questions.map((item, questionIndex) => (
                    <div key={item.question}>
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
                              {isCorrect && (
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#DFF3E8] ring-1 ring-[#BFE3D2]">
                                  <CheckCircle2 className="h-4 w-4 text-[#157363]" />
                                </span>
                              )}
                              {isYours && !isCorrect && (
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FDE3EA] ring-1 ring-[#F0C7D0]">
                                  <XCircle className="h-4 w-4 text-[#B83B58]" />
                                </span>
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
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#08749D]" />
                        ব্যাখ্যা: {item.explanation}
                      </p>
                    </div>
                  ))}
                  <p className="text-[12px] text-[#4F5B62]">
                    এখানে নমুনা হিসেবে {questions.length}টি প্রশ্ন দেখানো হয়েছে।
                  </p>
                    </>
                  )}
                </div>
              )}
            </section>
          )
        })}

        {incomplete.map((exam) => {
          const SubjectIcon = subjectIconFor(exam.subjectName, exam.subjectNameBn)
          return (
            <article
              key={exam.id}
              className="flex items-start gap-3 rounded-xl border border-dashed border-[#DCE3E8] bg-white p-4 sm:p-5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
                <SubjectIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h2 className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-[#181C1F]">
                  {exam.title}

                </h2>
                <p className="mt-1 text-[13px] tabular-nums text-[#4F5B62]">
                  {formatBanglaDate(exam.date)} · এই পরীক্ষাটি জমা দেওয়া হয়নি,
                  তাই এর কোনো উত্তরপত্র নেই।
                </p>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
