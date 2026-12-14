import { Check } from 'lucide-react'

const stepLabels = ['ক্লাস', 'লক্ষ্য', 'পরীক্ষা', 'নিশ্চিত']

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

          return (
            <li key={label} className="flex flex-1 items-center gap-2 last:flex-none">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold ${
                  isComplete
                    ? 'bg-[#157363] text-white'
                    : isCurrent
                      ? 'bg-[#08749D] text-white'
                      : 'border border-[#DCE3E8] bg-white text-[#4F5B62]'
                }`}
                aria-hidden="true"
              >
                {isComplete ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : index + 1}
              </span>
              <span
                className={`hidden text-[12px] font-medium sm:block ${
                  isCurrent ? 'text-[#181C1F]' : 'text-[#4F5B62]'
                }`}
              >
                {label}
              </span>
              {index < stepLabels.length - 1 && (
                <span
                  className={`h-px flex-1 ${isComplete ? 'bg-[#157363]' : 'bg-[#DCE3E8]'}`}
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
