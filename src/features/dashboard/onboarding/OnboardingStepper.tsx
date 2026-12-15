import { BookOpen, CalendarDays, Check, ClipboardCheck, Target } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const stepLabels = ['ক্লাস', 'লক্ষ্য', 'পরীক্ষা', 'নিশ্চিত']
const stepIcons: LucideIcon[] = [BookOpen, Target, CalendarDays, ClipboardCheck]

type OnboardingStepperProps = {
  current: number
}

export default function OnboardingStepper({ current }: OnboardingStepperProps) {
  return (
    <nav aria-label="প্রস্তুতি সাজানোর ধাপ">
      <ol className="flex items-center gap-2">
        {stepLabels.map((label, index) => {
          const isComplete = index < current
          const isCurrent = index === current
          const Icon = stepIcons[index]

          return (
            <li
              key={label}
              className="flex flex-1 items-center gap-2 last:flex-none"
              aria-current={isCurrent ? 'step' : undefined}
            >
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  isComplete
                    ? 'bg-[#08749D] text-white'
                    : isCurrent
                      ? 'bg-white text-[#08749D] ring-2 ring-[#08749D]'
                      : 'border border-[#DCE3E8] bg-white text-[#6B7A85]'
                }`}
                aria-hidden="true"
              >
                {isComplete ? (
                  <Check className="h-4 w-4" strokeWidth={3} />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </span>
              <span
                className={`hidden text-[12px] font-medium sm:block ${
                  isCurrent ? 'font-semibold text-[#181C1F]' : 'text-[#4F5B62]'
                }`}
              >
                {label}
              </span>
              {index < stepLabels.length - 1 && (
                <span
                  className={`h-px flex-1 ${isComplete ? 'bg-[#08749D]' : 'bg-[#DCE3E8]'}`}
                  aria-hidden="true"
                />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
