import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import AuthLayout from '../../layouts/AuthLayout'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function ForbiddenPage() {
  usePageTitle('প্রবেশাধিকার নেই | প্রস্তুতি')

  return (
    <AuthLayout
      eyebrow="প্রবেশাধিকার নেই"
      title="এই পাতাটি আপনার জন্য নয়"
      description="এই অংশটি শুধু অনুমোদিত প্রশাসনিক ব্যবহারকারীর জন্য। আপনার অ্যাকাউন্ট দিয়ে এখানে প্রবেশ করা যাবে না।"
    >
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFF1F3]">
          <ShieldAlert className="h-7 w-7 text-[#B83B58]" />
        </span>
        <Link to="/dashboard" className="primary-button mt-6 h-12 w-full">
          ড্যাশবোর্ডে ফিরে যান
        </Link>
      </div>
    </AuthLayout>
  )
}
