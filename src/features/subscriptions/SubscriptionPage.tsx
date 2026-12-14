import { CreditCard } from 'lucide-react'
import ModuleUnavailablePage from '../../components/ModuleUnavailablePage'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function SubscriptionPage() {
  usePageTitle('সাবস্ক্রিপশন | প্রস্তুতি')

  return (
    <ModuleUnavailablePage
      eyebrow="সাবস্ক্রিপশন"
      title="আপনার প্ল্যান ও সুবিধা"
      description="পেমেন্ট ও সাবস্ক্রিপশন মডিউল এখনো তৈরি হয়নি। কোনো ভুয়া প্ল্যান বা মূল্য এখানে দেখানো হচ্ছে না।"
      icon={CreditCard}
      emptyTitle="সাবস্ক্রিপশন এখনো চালু হয়নি"
      emptyDescription="প্ল্যান ও পেমেন্ট API যুক্ত হলে এখানে আপনার সক্রিয় সাবস্ক্রিপশন ও সুবিধা দেখা যাবে।"
    />
  )
}
