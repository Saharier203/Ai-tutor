import { ArrowLeft, Shield } from 'lucide-react'
import { Link } from 'react-router-dom'
import ModuleUnavailablePage from '../../components/ModuleUnavailablePage'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function AdminPage() {
  usePageTitle('প্রশাসন | প্রস্তুতি')

  return (
    <div className="min-h-screen bg-[#F7F9FD] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-[1000px]">
        <ModuleUnavailablePage
          eyebrow="প্রশাসন"
          title="প্রশাসনিক এলাকা"
          description="এই এলাকাটি শুধু অনুমোদিত প্রশাসনিক ব্যবহারকারীর জন্য। প্রশাসনিক UI এখনো তৈরি হয়নি; backend অনুমোদন ছাড়া কোনো শিক্ষার্থী এখানে ঢুকতে পারবে না।"
          icon={Shield}
          emptyTitle="প্রশাসনিক মডিউল এখনো প্রস্তুত নয়"
          emptyDescription="প্রশ্ন, শিক্ষাক্রম ও ব্যবহারকারী ব্যবস্থাপনার UI পরবর্তী ধাপে যুক্ত হবে।"
        />
        <Link to="/" className="secondary-button mt-5 h-11 w-fit px-4">
          <ArrowLeft className="h-4 w-4" />
          হোমে ফিরুন
        </Link>
      </div>
    </div>
  )
}
