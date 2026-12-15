import { CalendarDays, GraduationCap, Target } from 'lucide-react'
import FormField from '../../../components/FormField'
import { getExamYearOptions, targetGpaOptions } from '../../../mocks/onboardingOptions'
import { toDateInputValue } from '../../../utils/date'
import { toBanglaNumber } from '../../../utils/number'
import type { OnboardingErrors } from '../../../types/onboarding'

const minExamDate = toDateInputValue(new Date())

type ExamStepProps = {
  examName: string
  examYear: number
  examDate: string
  targetGpa: string
  classLabel?: string
  errors: OnboardingErrors
  onExamYearChange: (year: number) => void
  onExamDateChange: (date: string) => void
  onTargetGpaChange: (id: string) => void
}

export default function ExamStep({
  examName,
  examYear,
  examDate,
  targetGpa,
  classLabel,
  errors,
  onExamYearChange,
  onExamDateChange,
  onTargetGpaChange,
}: ExamStepProps) {
  const yearOptions = getExamYearOptions()

  return (
    <div className="space-y-7">
      <div className="flex items-start gap-3 rounded-xl border border-[#D5E6EF] bg-[#EFF7FC] p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#08749D] ring-1 ring-[#DCE3E8]">
          <GraduationCap className="h-5 w-5" />
        </span>
        <div>
          <p className="text-[12px] font-semibold text-[#08749D]">আপনার লক্ষ্য পরীক্ষা</p>
          <p className="mt-1 text-[20px] font-bold leading-7 text-[#181C1F]">{examName}</p>
          <p className="mt-1 text-[12px] leading-5 text-[#4F5B62]">
            {classLabel ? `${classLabel} অনুযায়ী` : 'শ্রেণি অনুযায়ী'} স্বয়ংক্রিয়ভাবে নির্ধারিত
            হয়েছে।
          </p>
        </div>
      </div>

      <fieldset>
        <legend className="text-[15px] font-semibold text-[#181C1F]">
          <span className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-[#08749D]" />
            কোন বছরে পরীক্ষা দেবেন?
          </span>
        </legend>
        <div
          role="group"
          aria-label="লক্ষ্য পরীক্ষার বছর"
          className="mt-3 flex flex-wrap gap-2"
        >
          {yearOptions.map((year) => {
            const active = examYear === year
            return (
              <button
                key={year}
                type="button"
                aria-pressed={active}
                onClick={() => onExamYearChange(year)}
                className={`min-h-11 rounded-lg border px-4 py-2 text-[14px] font-semibold transition-colors ${
                  active
                    ? 'border-[#08749D] bg-[#EFF7FC] text-[#005A7C]'
                    : 'border-[#DCE3E8] bg-white text-[#4F5B62] hover:border-[#A9CADB]'
                }`}
              >
                {toBanglaNumber(year)}
              </button>
            )
          })}
        </div>
      </fieldset>

      <FormField
        label="পরীক্ষার সম্ভাব্য তারিখ (ঐচ্ছিক)"
        type="date"
        value={examDate}
        onChange={onExamDateChange}
        min={minExamDate}
        hint="জানা না থাকলে খালি রাখুন—শুধু বছর আর লক্ষ্য দিয়েও শুরু করা যাবে।"
        error={errors.examDate}
      />

      <fieldset>
        <legend className="text-[15px] font-semibold text-[#181C1F]">
          <span className="flex items-center gap-2">
            <Target className="h-4 w-4 text-[#08749D]" />
            আপনার লক্ষ্য জিপিএ কত?
          </span>
        </legend>
        <div
          role="group"
          aria-label="লক্ষ্য জিপিএ"
          className="mt-3 flex flex-wrap gap-2"
        >
          {targetGpaOptions.map((option) => {
            const active = targetGpa === option.id
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => onTargetGpaChange(option.id)}
                className={`min-h-11 rounded-lg border px-4 py-2 text-[14px] font-semibold transition-colors ${
                  active
                    ? 'border-[#08749D] bg-[#EFF7FC] text-[#005A7C]'
                    : 'border-[#DCE3E8] bg-white text-[#4F5B62] hover:border-[#A9CADB]'
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>
        <p className="mt-2 flex items-center gap-1.5 text-[12px] leading-5 text-[#4F5B62]">
          <Target className="h-3.5 w-3.5 text-[#08749D]" />
          মাঝারি লক্ষ্য নিলে চাপ কম থাকে আর ধারাবাহিক থাকা সহজ হয়।
        </p>
      </fieldset>

      <div className="flex items-start gap-2 rounded-lg border border-[#DCE3E8] bg-[#F7F9FD] px-3 py-2.5 text-[12px] leading-5 text-[#4F5B62]">
        <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-[#08749D]" />
        <span>
          পরীক্ষার তারিখ জানা থাকলে সেটি দিন। এই তথ্য দিয়ে আপনার পড়ার শিডিউল ও
          রিভিশন রিমাইন্ডার সাজানো হবে।
        </span>
      </div>
    </div>
  )
}
