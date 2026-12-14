import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, Check, ClipboardCheck, TrendingUp } from 'lucide-react'
import BrandMark from '../components/BrandMark'

type AuthLayoutProps = {
  eyebrow: string
  title: ReactNode
  description: string
  children: ReactNode
  footer?: ReactNode
}

const benefits = [
  {
    icon: CalendarDays,
    title: 'নিজের মতো শিডিউল',
    text: 'ক্লাস, সময় আর পরীক্ষার তারিখ ধরে সাজানো পড়ার পরিকল্পনা।',
  },
  {
    icon: ClipboardCheck,
    title: 'বোর্ড-ধাঁচের অনুশীলন',
    text: 'MCQ আর সৃজনশীল প্রশ্নে প্রস্তুতি যাচাই করুন।',
  },
  {
    icon: TrendingUp,
    title: 'অগ্রগতির পরিষ্কার ছবি',
    text: 'কতটা এগোলেন, কোথায় আরও সময় দরকার—সব এক জায়গায়।',
  },
]

export default function AuthLayout({
  eyebrow,
  title,
  description,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <div className="hero-gradient min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-[1152px] flex-col px-5 lg:px-6">
        <header className="flex items-center justify-between py-5">
          <Link to="/" aria-label="প্রস্তুতি হোম">
            <BrandMark />
          </Link>
          <Link
            to="/"
            className="text-[13px] font-semibold text-[#4F5B62] transition-colors hover:text-[#08749D]"
          >
            হোমে ফিরুন
          </Link>
        </header>

        <div className="grid flex-1 items-center gap-10 pb-10 lg:grid-cols-[1fr_460px] lg:gap-16 lg:pb-16">
          <section className="hidden lg:block" aria-label="প্রস্তুতি সম্পর্কে">
            <p className="eyebrow">শুরুটা আপনার হাতে</p>
            <p className="mt-3 max-w-[560px] text-[40px] font-bold leading-[1.15] text-[#181C1F]">
              প্রতিদিনের ছোট্ট প্রস্তুতি,
              <br />
              <span className="text-[#026AA1]">পরীক্ষার বড় আত্মবিশ্বাস।</span>
            </p>
            <p className="mt-5 max-w-[480px] text-[15px] leading-6 text-[#4F5B62]">
              নিজের ক্লাস আর লক্ষ্য অনুযায়ী সাজানো পড়া, বোর্ড-ধাঁচের অনুশীলন আর
              অগ্রগতির পরিষ্কার হিসাব—সব একসাথে।
            </p>

            <ul className="mt-8 space-y-4">
              {benefits.map(({ icon: Icon, title: benefitTitle, text }) => (
                <li key={benefitTitle} className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#DCE3E8] bg-white">
                    <Icon className="h-5 w-5 text-[#08749D]" />
                  </span>
                  <span>
                    <span className="block text-[15px] font-semibold text-[#181C1F]">
                      {benefitTitle}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-5 text-[#4F5B62]">
                      {text}
                    </span>
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-8 rounded-xl border border-[#DCE3E8] bg-white p-4">
              <p className="flex items-center gap-2 text-[13px] font-semibold text-[#157363]">
                <Check className="h-4 w-4" />
                ক্রেডিট কার্ড লাগবে না
              </p>
              <p className="mt-1 text-[13px] leading-5 text-[#4F5B62]">
                শুধু ক্লাস, লক্ষ্য আর পরীক্ষার তথ্য জানালেই আপনার প্রস্তুতি শুরু।
              </p>
            </div>
          </section>

          <main className="w-full">
            <div className="rounded-2xl border border-[#DCE3E8] bg-white p-6 shadow-[0_20px_45px_-35px_rgba(24,28,31,0.55)] sm:p-8">
              <p className="eyebrow">{eyebrow}</p>
              <h1 className="mt-2 text-[28px] font-bold leading-9 text-[#181C1F] sm:text-[32px] sm:leading-10">
                {title}
              </h1>
              <p className="mt-2 text-[14px] leading-6 text-[#4F5B62]">{description}</p>
              <div className="mt-6">{children}</div>
            </div>
            {footer && (
              <div className="mt-4 text-center text-[13px] leading-5 text-[#4F5B62]">
                {footer}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
