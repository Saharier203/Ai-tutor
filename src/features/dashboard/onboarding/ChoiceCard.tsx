import { Check } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

type ChoiceCardProps = {
  name: string
  value: string
  label: string
  type: 'radio' | 'checkbox'
  selected: boolean
  onChange: () => void
  description?: string
  meta?: string
  icon?: LucideIcon
}

export default function ChoiceCard({
  name,
  value,
  label,
  type,
  selected,
  onChange,
  description,
  meta,
  icon: Icon,
}: ChoiceCardProps) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors focus-within:outline focus-within:outline-[3px] focus-within:outline-offset-2 focus-within:outline-[rgba(8,116,157,0.35)] ${
        selected
          ? 'border-[#08749D] bg-[#EFF7FC]'
          : 'border-[#DCE3E8] bg-white hover:border-[#A9CADB]'
      }`}
    >
      <input
        type={type}
        name={name}
        value={value}
        checked={selected}
        onChange={onChange}
        className="sr-only"
      />
      <span
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border ${
          type === 'radio' ? 'rounded-full' : 'rounded'
        } ${selected ? 'border-[#08749D] bg-[#08749D]' : 'border-[#C4CED4] bg-white'}`}
        aria-hidden="true"
      >
        {selected &&
          (type === 'radio' ? (
            <span className="h-2 w-2 rounded-full bg-white" />
          ) : (
            <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
          ))}
      </span>

      {Icon && (
        <span
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ${
            selected ? 'ring-[#08749D]' : 'ring-[#DCE3E8]'
          }`}
        >
          <Icon className="h-4 w-4" />
        </span>
      )}

      <span className="min-w-0 flex-1">
        <span className="block text-[14px] font-semibold leading-5 text-[#181C1F]">
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block text-[12px] leading-5 text-[#4F5B62]">
            {description}
          </span>
        )}
        {meta && (
          <span className="mt-1 inline-block rounded bg-[#F7F9FD] px-2 py-0.5 text-[11px] font-medium text-[#4F5B62] ring-1 ring-[#DCE3E8]">
            {meta}
          </span>
        )}
      </span>
    </label>
  )
}
