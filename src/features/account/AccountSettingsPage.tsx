import { useNavigate } from 'react-router-dom'
import { KeyRound, LogOut, Mail, ShieldCheck, Timer, UserRound } from 'lucide-react'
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
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
            <UserRound className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[18px] font-bold text-[#181C1F]">পরিচয়</h2>
            <p className="mt-1 truncate text-[15px] font-semibold text-[#181C1F]">{user.name}</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-[#4F5B62]">
              <Mail className="h-3.5 w-3.5 shrink-0 text-[#08749D]" />
              <span className="truncate">{user.email}</span>
            </p>
            <span className="mt-2 inline-block rounded-md bg-[#EFF7FC] px-2 py-0.5 text-[11px] font-bold text-[#005A7C] ring-1 ring-[#DCE3E8]">
              {user.role === 'student' ? 'শিক্ষার্থী' : user.role}
            </span>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#157363] ring-1 ring-[#DCE3E8]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-[18px] font-bold text-[#181C1F]">সক্রিয় সেশন ও নিরাপত্তা</h2>
            <p className="mt-1 text-[13px] leading-6 text-[#4F5B62]">
              <span className="font-semibold text-[#181C1F]">{user.email}</span> হিসেবে লগ ইন
              আছেন। পাবলিক ডিভাইসে ব্যবহারের পর লগ আউট করুন।
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-3 rounded-xl border border-[#DCE3E8] bg-[#F7F9FD] p-4">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
            <Timer className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-[13px] font-bold text-[#181C1F]">সেশনের মেয়াদ</h3>
            <p className="mt-0.5 text-[13px] leading-6 text-[#4F5B62]">
              {session
                ? `বর্তমান সেশন শেষ হবে: ${formatBanglaDate(new Date(session.expiresAt).toISOString().slice(0, 10))}। মেয়াদ শেষ হলে স্বয়ংক্রিয়ভাবে লগ আউট হয়ে যাবেন — তখন আবার লগ ইন করুন।`
                : 'সক্রিয় সেশন পাওয়া যায়নি। মেয়াদ শেষ হয়ে থাকলে আবার লগ ইন করুন।'}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
            <KeyRound className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-[18px] font-bold text-[#181C1F]">পাসওয়ার্ড পরিবর্তন</h2>
            <p className="mt-1 text-[13px] leading-6 text-[#4F5B62]">
              পাসওয়ার্ড পরিবর্তনের API এখনো তৈরি হয়নি। এই মুহূর্তে সহায়তার ইমেইলে যোগাযোগ
              করুন। আপনার বর্তমান পাসওয়ার্ড কোথাও সংরক্ষণ করা হয় না।
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[#F0C7D0] bg-[#FFF7F8] p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#B83B58] ring-1 ring-[#F0C7D0]">
            <LogOut className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-[16px] font-bold text-[#B83B58]">লগ আউট</h2>
            <p className="mt-1 text-[13px] leading-6 text-[#4F5B62]">
              এই ডিভাইস থেকে লগ আউট করলে আবার ব্যবহার করতে লগ ইন করতে হবে।
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-5 flex h-11 items-center gap-2 rounded-lg bg-[#B83B58] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#A8324F]"
        >
          <LogOut className="h-4 w-4" />
          লগ আউট করুন
        </button>
      </section>
    </div>
  )
}
