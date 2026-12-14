import { Link } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import AuthLayout from '../../layouts/AuthLayout'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function NotFoundPage() {
  usePageTitle('পাতা পাওয়া যায়নি | প্রস্তুতি')

  return (
    <AuthLayout
      eyebrow="৪০৪"
      title="পাতাটি পাওয়া যায়নি"
      description="ঠিকানাটি ভুল হতে পারে, অথবা পাতাটি সরানো হয়েছে। নিচের লিংক থেকে শুরু করুন।"
    >
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EFF7FC]">
          <SearchX className="h-7 w-7 text-[#08749D]" />
        </span>
        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <Link to="/" className="secondary-button h-12">
            হোমে যান
          </Link>
          <Link to="/dashboard" className="primary-button h-12">
            ড্যাশবোর্ড
          </Link>
        </div>
      </div>
    </AuthLayout>
  )
}
