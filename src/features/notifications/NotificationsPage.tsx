import { Bell } from 'lucide-react'
import ModuleUnavailablePage from '../../components/ModuleUnavailablePage'
import { usePageTitle } from '../../hooks/usePageTitle'

export default function NotificationsPage() {
  usePageTitle('নোটিফিকেশন | প্রস্তুতি')

  return (
    <ModuleUnavailablePage
      eyebrow="নোটিফিকেশন"
      title="আপনার রিমাইন্ডার ও আপডেট"
      description="নোটিফিকেশন মডিউল এখনো backend-এ যোগ হয়নি। প্রকৃত রিমাইন্ডার চালু হলে এখানে দেখা যাবে।"
      icon={Bell}
      emptyTitle="এখনো কোনো নোটিফিকেশন নেই"
      emptyDescription="পড়ার রিমাইন্ডার বা গুরুত্বপূর্ণ আপডেট তৈরি হলে এখানে দেখা যাবে।"
    />
  )
}
