import { BookOpen } from 'lucide-react'

type BrandMarkProps = {
  size?: 'sm' | 'md'
  showTagline?: boolean
}

export default function BrandMark({ size = 'md', showTagline = true }: BrandMarkProps) {
  const isSmall = size === 'sm'

  return (
    <span className="flex items-center gap-3">
      <span
        className={`flex shrink-0 items-center justify-center bg-[#08749D] ${
          isSmall ? 'h-10 w-11 rounded-lg' : 'h-12 w-14 rounded-xl'
        }`}
      >
        <BookOpen
          className={`text-white ${isSmall ? 'h-4 w-4' : 'h-5 w-5'}`}
          strokeWidth={2.2}
        />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-semibold text-[#181C1F] ${
            isSmall ? 'text-[16px]' : 'text-[17px]'
          }`}
        >
          প্রস্তুতি
        </span>
        {showTagline && (
          <span className="mt-1 text-[12px] font-medium text-[#4F5B62]">
            শিখো বুঝে, এগিয়ে যাও
          </span>
        )}
      </span>
    </span>
  )
}
