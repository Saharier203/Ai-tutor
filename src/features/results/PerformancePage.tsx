import { TrendingUp } from 'lucide-react'
import ModuleUnavailablePage from '../../components/ModuleUnavailablePage'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function PerformancePage() {
  usePageTitle('পারফরম্যান্স | প্রস্তুতি')

  return (
    <ModuleUnavailablePage
      eyebrow="পারফরম্যান্স"
      title="প্রকৃত অগ্রগতির ছবি"
      description="পারফরম্যান্স বিশ্লেষণ বাস্তব পরীক্ষার ফলাফলের উপর নির্ভর করে। ফলাফল মডিউল চালু হলে এখানে প্রকৃত অগ্রগতি দেখানো হবে।"
      icon={TrendingUp}
      emptyTitle="পারফরম্যান্স ডেটা এখনো নেই"
      emptyDescription="আপনার প্রকৃত ফলাফল তৈরি হলে এখানে বিষয়ভিত্তিক অগ্রগতি ও দুর্বল জায়গার বিশ্লেষণ দেখা যাবে।"
    />
  )
}
