import type { LucideIcon } from 'lucide-react'
import EmptyStateCard from './EmptyStateCard'

type ModuleUnavailablePageProps = {
  eyebrow: string
  title: string
  description: string
  icon: LucideIcon
  emptyTitle: string
  emptyDescription: string
}

export default function ModuleUnavailablePage({
  eyebrow,
  title,
  description,
  icon,
  emptyTitle,
  emptyDescription,
}: ModuleUnavailablePageProps) {
  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
          {title}
        </h1>
        <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4F5B62]">
          {description}
        </p>
      </div>
      <EmptyStateCard icon={icon} title={emptyTitle} description={emptyDescription} />
    </div>
  )
}
