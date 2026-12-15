import {
  CalendarCheck,
  ClipboardCheck,
  Pencil,
  Target,
  TrendingUp,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import ChoiceCard from './ChoiceCard'
import { dailyStudyOptions, goalOptions } from '../../../mocks/onboardingOptions'
import type { OnboardingErrors } from '../../../types/onboarding'

const goalIcons: Record<string, LucideIcon> = {
  'daily-habit': CalendarCheck,
  'board-prep': Target,
  'weak-topics': TrendingUp,
  'weak-topic': TrendingUp,
  skill: TrendingUp,
  'mcq-practice': ClipboardCheck,
  'creative-writing': Pencil,
  revision: TrendingUp,
}

type GoalStepProps = {
  goalIds: string[]
  dailyMinutes: number
  errors: OnboardingErrors
  onToggleGoal: (goalId: string) => void
  onDailyMinutesChange: (minutes: number) => void
}

export default function GoalStep({
  goalIds,
  dailyMinutes,
  errors,
  onToggleGoal,
  onDailyMinutesChange,
}: GoalStepProps) {
  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="text-[15px] font-semibold text-[#181C1F]">
          এই সময়ে আপনার মূল লক্ষ্যগুলো কী?
        </legend>
        <p className="mt-1 text-[13px] leading-5 text-[#4F5B62]">
          একাধিক লক্ষ্য বেছে নিতে পারেন। প্রথম দিকে ২–৩টি লক্ষ্য নিয়েই শুরু করা ভালো।
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {goalOptions.map((option) => (
            <ChoiceCard
              key={option.id}
              name="goals"
              value={option.id}
              type="checkbox"
              label={option.label}
              description={option.description}
              icon={goalIcons[option.id] ?? Target}
              selected={goalIds.includes(option.id)}
              onChange={() => onToggleGoal(option.id)}
            />
          ))}
        </div>

        {errors.goalIds && (
          <p role="alert" className="mt-2 text-[12px] font-medium text-[#B83B58]">
            {errors.goalIds}
          </p>
        )}
      </fieldset>

      <fieldset>
        <legend className="text-[15px] font-semibold text-[#181C1F]">
          প্রতিদিন কতটুকু সময় দিতে চান?
        </legend>
        <p className="mt-1 text-[13px] leading-5 text-[#4F5B62]">
          পরে বাড়ানো যাবে—শুরুতে বাস্তবসম্মত একটা লক্ষ্য বেছে নিন।
        </p>

        <div
          role="group"
          aria-label="দৈনিক পড়ার সময়"
          className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4"
        >
          {dailyStudyOptions.map((option) => {
            const active = dailyMinutes === option.minutes
            return (
              <button
                key={option.minutes}
                type="button"
                aria-pressed={active}
                onClick={() => onDailyMinutesChange(option.minutes)}
                className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                  active
                    ? 'border-[#08749D] bg-[#EFF7FC]'
                    : 'border-[#DCE3E8] bg-white hover:border-[#A9CADB]'
                }`}
              >
                <span className="block text-[14px] font-semibold text-[#181C1F]">
                  {option.label}
                </span>
                <span className="mt-0.5 block text-[11px] leading-4 text-[#4F5B62]">
                  {option.description}
                </span>
              </button>
            )
          })}
        </div>

        {errors.dailyMinutes && (
          <p role="alert" className="mt-2 text-[12px] font-medium text-[#B83B58]">
            {errors.dailyMinutes}
          </p>
        )}
      </fieldset>
    </div>
  )
}
