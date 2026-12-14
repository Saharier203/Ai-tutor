import { History } from 'lucide-react'
import ModuleUnavailablePage from '../../components/ModuleUnavailablePage'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function ExamHistoryPage() {
  usePageTitle('পরীক্ষার ইতিহাস | প্রস্তুতি')

  return (
    <ModuleUnavailablePage
      eyebrow="পরীক্ষার ইতিহাস"
      title="আপনার পরীক্ষাগুলো এক জায়গায়"
      description="পরীক্ষার রেকর্ড সংরক্ষণ শুরু হলে এখানে আগের সব পরীক্ষার তালিকা ও অবস্থা দেখা যাবে।"
      icon={History}
      emptyTitle="এখনো কোনো পরীক্ষার ইতিহাস নেই"
      emptyDescription="পরীক্ষা ও সাবমিশন মডিউল এখনো চালু হয়নি। প্রকৃত রেকর্ড তৈরি হলে এখানে দেখা যাবে।"
    />
  )
}
