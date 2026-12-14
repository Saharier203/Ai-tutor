import { useNavigate } from 'react-router-dom'
import { KeyRound, LogOut, ShieldCheck, Timer } from 'lucide-react'
import { useAuth } from '../../app/AuthProvider'
import { readSession } from '../../services/authSession'
import { usePageTitle } from '../../hooks/usePageTitle'
import { formatBanglaDate } from '../../utils/date'

export default function AccountSettingsPage() {
  usePageTitle('অ্যাকাউন্ট সেটিংস | প্রস্তুতি')

  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) return null

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  const session = readSession()

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">অ্যাকাউন্ট সেটিংস</p>
        <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
          নিরাপত্তা ও সেশন
        </h1>
        <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4F5B62]">
          আপনার অ্যাকাউন্টের সেশন এখান থেকে নিয়ন্ত্রণ করুন।
        </p>
      </div>

      <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#157363]" />
          <div>
            <h2 className="text-[18px] font-bold text-[#181C1F]">সক্রিয় সেশন</h2>
            <p className="mt-1 text-[13px] leading-6 text-[#4F5B62]">
              <span className="font-semibold text-[#181C1F]">{user.email}</span> হিসেবে লগ ইন
              আছেন। পাবলিক ডিভাইসে ব্যবহারের পর লগ আউট করুন।
            </p>
          </div>
        </div>

        <button type="button" onClick={handleLogout} className="primary-button mt-5 h-11 px-4">
          <LogOut className="h-4 w-4" />
          লগ আউট করুন
        </button>
      </section>

      <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <Timer className="mt-0.5 h-5 w-5 shrink-0 text-[#08749D]" />
          <div>
            <h2 className="text-[16px] font-bold text-[#181C1F]">সেশনের মেয়াদ</h2>
            <p className="mt-1 text-[13px] leading-6 text-[#4F5B62]">
              {session
                ? `বর্তমান সেশন শেষ হবে: ${formatBanglaDate(new Date(session.expiresAt).toISOString().slice(0, 10))}। মেয়াদ শেষ হলে স্বয়ংক্রিয়ভাবে লগ আউট হয়ে যাবেন — তখন আবার লগ ইন করুন।`
                : 'সক্রিয় সেশন পাওয়া যায়নি। মেয়াদ শেষ হয়ে থাকলে আবার লগ ইন করুন।'}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-[#08749D]" />
          <div>
            <h2 className="text-[18px] font-bold text-[#181C1F]">পাসওয়ার্ড পরিবর্তন</h2>
            <p className="mt-1 text-[13px] leading-6 text-[#4F5B62]">
              পাসওয়ার্ড পরিবর্তনের API এখনো তৈরি হয়নি। এই মুহূর্তে সহায়তার ইমেইলে যোগাযোগ
              করুন। আপনার বর্তমান পাসওয়ার্ড কোথাও সংরক্ষণ করা হয় না।
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
