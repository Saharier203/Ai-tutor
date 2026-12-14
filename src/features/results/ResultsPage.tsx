import { BarChart3 } from 'lucide-react'
import ModuleUnavailablePage from '../../components/ModuleUnavailablePage'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function ResultsPage() {
  usePageTitle('ফলাফল | প্রস্তুতি')

  return (
    <ModuleUnavailablePage
      eyebrow="ফলাফল"
      title="পরীক্ষার ফলাফল ও বিশ্লেষণ"
      description="গ্রেডিং ও ফলাফল API এখনো তৈরি হয়নি। এই পাতাটি প্রস্তুত হলে এখানে প্রকৃত স্কোর ও ভুল বিশ্লেষণ দেখা যাবে।"
      icon={BarChart3}
      emptyTitle="এখনো কোনো ফলাফল নেই"
      emptyDescription="কোনো অনুমানভিত্তিক স্কোর দেখানো হচ্ছে না। পরীক্ষা সম্পন্ন হলে এবং ফলাফল সংরক্ষিত হলে এখানে দেখা যাবে।"
    />
  )
}
