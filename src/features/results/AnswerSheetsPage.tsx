import { FileText } from 'lucide-react'
import ModuleUnavailablePage from '../../components/ModuleUnavailablePage'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function AnswerSheetsPage() {
  usePageTitle('উত্তরপত্র | প্রস্তুতি')

  return (
    <ModuleUnavailablePage
      eyebrow="উত্তরপত্র"
      title="জমা দেওয়া উত্তরপত্র দেখুন"
      description="উত্তর সংরক্ষণ ও পুনরায় দেখার মডিউল এখনো backend-এ যোগ হয়নি।"
      icon={FileText}
      emptyTitle="এখনো কোনো উত্তরপত্র নেই"
      emptyDescription="পরীক্ষার সাবমিশন API চালু হলে জমা দেওয়া উত্তরপত্র এখানে দেখা যাবে।"
    />
  )
}
