import { LifeBuoy, Mail } from 'lucide-react'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function SupportPage() {
  usePageTitle('সহায়তা | প্রস্তুতি')

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">সহায়তা</p>
        <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
          সাহায্য দরকার?
        </h1>
        <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4F5B62]">
          অ্যাকাউন্ট, অনবোর্ডিং বা পড়ার বিষয়ে সমস্যা হলে আমাদের ইমেইল করুন। সহায়তা টিকেট
          সিস্টেম এখনো backend-এ যোগ হয়নি, তাই এই মুহূর্তে ইমেইলই যোগাযোগের উপায়।
        </p>
      </div>

      <div className="rounded-2xl border border-[#DCE3E8] bg-white p-6 sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF7FC]">
          <LifeBuoy className="h-5 w-5 text-[#08749D]" />
        </span>
        <h2 className="mt-3 text-[18px] font-bold text-[#181C1F]">ইমেইলে যোগাযোগ করুন</h2>
        <p className="mt-1.5 text-[13px] leading-6 text-[#4F5B62]">
          আপনার ইমেইল ঠিকানা ও সমস্যার বিবরণ লিখে পাঠান।
        </p>
        <a href="mailto:hello@prostuti.app" className="primary-button mt-4 h-11 w-fit px-4">
          <Mail className="h-4 w-4" />
          hello@prostuti.app
        </a>
      </div>
    </div>
  )
}
