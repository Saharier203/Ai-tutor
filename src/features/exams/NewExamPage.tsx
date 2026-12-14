import { ClipboardList } from 'lucide-react'
import ModuleUnavailablePage from '../../components/ModuleUnavailablePage'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function NewExamPage() {
  usePageTitle('নতুন পরীক্ষা | প্রস্তুতি')

  return (
    <ModuleUnavailablePage
      eyebrow="নতুন পরীক্ষা"
      title="অনুশীলন পরীক্ষা শুরু করুন"
      description="প্রশ্ন ও পরীক্ষা মডিউল এখনো backend-এ তৈরি হয়নি। এই পাতাটি প্রস্তুত হলে এখান থেকেই বোর্ড-ধাঁচের পরীক্ষা শুরু করা যাবে।"
      icon={ClipboardList}
      emptyTitle="পরীক্ষা মডিউল এখনো প্রস্তুত নয়"
      emptyDescription="কোনো ভুয়া প্রশ্ন বা স্কোর দেখানো হচ্ছে না। পরীক্ষা API যুক্ত হলে এখানে প্রকৃত অনুশীলন শুরু করা যাবে।"
    />
  )
}
