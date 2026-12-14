import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type EmptyStateCardProps = {
  icon: LucideIcon
  title: string
  description: string
  action?: ReactNode
}

export default function EmptyStateCard({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateCardProps) {
  return (
    <div className="rounded-2xl border border-dashed border-[#DCE3E8] bg-white p-6 text-center sm:p-8">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF7FC]">
        <Icon className="h-5 w-5 text-[#08749D]" />
      </span>
      <h2 className="mt-3 text-[18px] font-bold text-[#181C1F]">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-[520px] text-[13px] leading-6 text-[#4F5B62]">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
