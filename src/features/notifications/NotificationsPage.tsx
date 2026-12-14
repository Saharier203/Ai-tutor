import { useState } from 'react'
import {
  Bell,
  CheckCheck,
  ClipboardList,
  CreditCard,
  FileText,
  Megaphone,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
import { usePageTitle } from '../../hooks/usePageTitle'
import { readJson, writeJson } from '../../utils/storage'

type NotificationCategory = 'exam' | 'written' | 'subscription' | 'announcement'

interface DemoNotification {
  id: string
  category: NotificationCategory
  title: string
  message: string
  timeLabel: string
}

const CATEGORY_META: Record<NotificationCategory, { label: string; icon: LucideIcon }> = {
  exam: { label: 'পরীক্ষা', icon: ClipboardList },
  written: { label: 'লিখিত মূল্যায়ন', icon: FileText },
  subscription: { label: 'সাবস্ক্রিপশন', icon: CreditCard },
  announcement: { label: 'ঘোষণা', icon: Megaphone },
}

const DEMO_NOTIFICATIONS: DemoNotification[] = [
  {
    id: 'demo-notif-1',
    category: 'written',
    title: 'লিখিত উত্তরপত্রের মূল্যায়ন সম্পন্ন (ডেমো)',
    message: 'রসায়ন লিখিত পরীক্ষার ডেমো মূল্যায়ন শেষ হয়েছে। ফলাফল পারফরম্যান্স পাতায় দেখুন।',
    timeLabel: '২ ঘণ্টা আগে',
  },
  {
    id: 'demo-notif-2',
    category: 'exam',
    title: 'নতুন MCQ পরীক্ষা পাওয়া গেছে (ডেমো)',
    message: 'গণিত — সংখ্যা পদ্ধতি অধ্যায়ের একটি ডেমো অনুশীলন পরীক্ষা যোগ করা হয়েছে।',
    timeLabel: 'গতকাল',
  },
  {
    id: 'demo-notif-3',
    category: 'subscription',
    title: 'ফ্রি প্ল্যানের ব্যবহার (ডেমো)',
    message: 'এই সপ্তাহে আপনার ডেমো MCQ ব্যবহার ৪/১০টি। সীমা শেষ হলে প্রিমিয়াম দেখুন।',
    timeLabel: '২ দিন আগে',
  },
  {
    id: 'demo-notif-4',
    category: 'exam',
    title: 'পরীক্ষার ফলাফল প্রকাশিত (ডেমো)',
    message: 'পদার্থবিজ্ঞান — গতির ডেমো পরীক্ষার স্কোর উত্তরপত্রে দেখা যাবে।',
    timeLabel: '৩ দিন আগে',
  },
  {
    id: 'demo-notif-5',
    category: 'announcement',
    title: 'প্ল্যাটফর্ম আপডেট (ডেমো ঘোষণা)',
    message: 'শিক্ষা উপকরণ অংশে নতুন ডেমো বই যোগ করা হয়েছে।',
    timeLabel: '১ সপ্তাহ আগে',
  },
]

const READ_KEY = 'demo-notifications-read'
const FILTERS: { value: 'all' | NotificationCategory; label: string }[] = [
  { value: 'all', label: 'সব' },
  { value: 'exam', label: 'পরীক্ষা' },
  { value: 'written', label: 'লিখিত মূল্যায়ন' },
  { value: 'subscription', label: 'সাবস্ক্রিপশন' },
  { value: 'announcement', label: 'ঘোষণা' },
]

export default function NotificationsPage() {
  usePageTitle('নোটিফিকেশন (ডেমো প্রিভিউ) | প্রস্তুতি')

  const [filter, setFilter] = useState<'all' | NotificationCategory>('all')
  const [readIds, setReadIds] = useState<string[]>(() => readJson<string[]>(READ_KEY) ?? [])

  const visible = DEMO_NOTIFICATIONS.filter(
    (item) => filter === 'all' || item.category === filter,
  )
  const unreadCount = DEMO_NOTIFICATIONS.filter((item) => !readIds.includes(item.id)).length

  function markRead(id: string) {
    setReadIds((previous) => {
      if (previous.includes(id)) return previous
      const next = [...previous, id]
      writeJson(READ_KEY, next)
      return next
    })
  }

  function markAllRead() {
    const all = DEMO_NOTIFICATIONS.map((item) => item.id)
    setReadIds(all)
    writeJson(READ_KEY, all)
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">নোটিফিকেশন</p>
        <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
          আপনার রিমাইন্ডার ও আপডেট
        </h1>
        <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4F5B62]">
          পরীক্ষা, লিখিত মূল্যায়ন, সাবস্ক্রিপশন ও ঘোষণার ডেমো নোটিফিকেশন এখানে
          দেখানো হচ্ছে।
        </p>
      </div>

      <DemoPreviewBanner />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="নোটিফিকেশন ফিল্টার">
          {FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              aria-pressed={filter === item.value}
              className={`h-9 rounded-lg px-3 text-[12px] font-semibold transition-colors ${
                filter === item.value
                  ? 'bg-[#08749D] text-white'
                  : 'border border-[#DCE3E8] bg-white text-[#4F5B62] hover:text-[#08749D]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={markAllRead}
          disabled={unreadCount === 0}
          className="secondary-button h-9 px-3 text-[12px] disabled:opacity-40"
        >
          <CheckCheck className="h-4 w-4" />
          সব পড়া হয়েছে চিহ্নিত করুন ({unreadCount}টি অপঠিত)
        </button>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DCE3E8] bg-white p-6 text-center sm:p-8">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF7FC]">
            <Bell className="h-5 w-5 text-[#08749D]" />
          </span>
          <h2 className="mt-3 text-[16px] font-bold text-[#181C1F]">এই ধরনের ডেমো নোটিফিকেশন নেই</h2>
          <p className="mt-1 text-[13px] text-[#4F5B62]">অন্য ফিল্টার বেছে দেখুন।</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {visible.map((item) => {
            const Icon = CATEGORY_META[item.category].icon
            const isUnread = !readIds.includes(item.id)
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => markRead(item.id)}
                  className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-colors sm:p-5 ${
                    isUnread
                      ? 'border-[#A9CADB] bg-[#EFF7FC]'
                      : 'border-[#DCE3E8] bg-white hover:border-[#A9CADB]'
                  }`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#08749D]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[14px] font-semibold text-[#181C1F]">{item.title}</span>
                      <span className="rounded bg-[#FFF3D6] px-1.5 py-0.5 text-[10px] font-bold text-[#7A5B00]">
                        ডেমো
                      </span>
                      {isUnread && <span className="h-2 w-2 rounded-full bg-[#08749D]" aria-label="অপঠিত" />}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-6 text-[#4F5B62]">
                      {item.message}
                    </span>
                    <span className="mt-1 block text-[11px] text-[#4F5B62]">
                      {CATEGORY_META[item.category].label} · {item.timeLabel}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
