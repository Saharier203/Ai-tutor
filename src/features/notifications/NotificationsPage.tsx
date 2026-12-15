import { useState } from 'react'
import {
  Bell,
  BellRing,
  CheckCheck,
  ClipboardList,
  CreditCard,
  FileText,
  MailOpen,
  Megaphone,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
import { StatCard } from '../../components/studentViz'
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
    title: 'লিখিত উত্তরপত্রের মূল্যায়ন সম্পন্ন',
    message: 'রসায়ন লিখিত পরীক্ষার মূল্যায়ন শেষ হয়েছে। ফলাফল পারফরম্যান্স পাতায় দেখুন।',
    timeLabel: '২ ঘণ্টা আগে',
  },
  {
    id: 'demo-notif-2',
    category: 'exam',
    title: 'নতুন MCQ পরীক্ষা পাওয়া গেছে',
    message: 'গণিত — সংখ্যা পদ্ধতি অধ্যায়ের একটি অনুশীলন পরীক্ষা যোগ করা হয়েছে।',
    timeLabel: 'গতকাল',
  },
  {
    id: 'demo-notif-3',
    category: 'subscription',
    title: 'ফ্রি প্ল্যানের ব্যবহার',
    message: 'এই সপ্তাহে আপনার MCQ ব্যবহার ৪/১০টি। সীমা শেষ হলে প্রিমিয়াম দেখুন।',
    timeLabel: '২ দিন আগে',
  },
  {
    id: 'demo-notif-4',
    category: 'exam',
    title: 'পরীক্ষার ফলাফল প্রকাশিত',
    message: 'পদার্থবিজ্ঞান — গতির পরীক্ষার স্কোর উত্তরপত্রে দেখা যাবে।',
    timeLabel: '৩ দিন আগে',
  },
  {
    id: 'demo-notif-5',
    category: 'announcement',
    title: 'প্ল্যাটফর্ম আপডেট',
    message: 'শিক্ষা উপকরণ অংশে নতুন বই যোগ করা হয়েছে।',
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
  usePageTitle('নোটিফিকেশন | প্রস্তুতি')

  const [filter, setFilter] = useState<'all' | NotificationCategory>('all')
  const [readIds, setReadIds] = useState<string[]>(() => readJson<string[]>(READ_KEY) ?? [])

  const visible = DEMO_NOTIFICATIONS.filter(
    (item) => filter === 'all' || item.category === filter,
  )
  const unreadCount = DEMO_NOTIFICATIONS.filter((item) => !readIds.includes(item.id)).length
  const totalCount = DEMO_NOTIFICATIONS.length
  const readCount = totalCount - unreadCount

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
          পরীক্ষা, লিখিত মূল্যায়ন, সাবস্ক্রিপশন ও ঘোষণার নোটিফিকেশন এখানে
          দেখানো হচ্ছে।
        </p>
      </div>

      <DemoPreviewBanner />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard icon={Bell} label="মোট নোটিফিকেশন" value={String(totalCount)} sublabel="সব বিভাগ মিলিয়ে" />
        <StatCard icon={BellRing} label="অপঠিত" value={String(unreadCount)} sublabel="এখনো পড়া হয়নি" />
        <StatCard icon={MailOpen} label="পড়া হয়েছে" value={String(readCount)} sublabel="আপনি দেখেছেন" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="নোটিফিকেশন ফিল্টার">
          {FILTERS.map((item) => {
            const FilterIcon = item.value === 'all' ? Bell : CATEGORY_META[item.value].icon
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                aria-pressed={filter === item.value}
                className={`flex h-9 items-center gap-1.5 rounded-lg px-3 text-[12px] font-semibold transition-colors ${
                  filter === item.value
                    ? 'bg-[#08749D] text-white'
                    : 'border border-[#DCE3E8] bg-white text-[#4F5B62] hover:text-[#08749D]'
                }`}
              >
                <FilterIcon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            )
          })}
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
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
            <Bell className="h-5 w-5" />
          </span>
          <h2 className="mt-3 text-[16px] font-bold text-[#181C1F]">এই ধরনের নোটিফিকেশন নেই</h2>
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
                      ? 'border-[#08749D] bg-[#EFF7FC] ring-1 ring-[#08749D]'
                      : 'border-[#DCE3E8] bg-white hover:border-[#A9CADB]'
                  }`}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[14px] font-semibold text-[#181C1F]">{item.title}</span>
                      
                      {isUnread && (
                        <>
                          <span className="h-2 w-2 rounded-full bg-[#08749D]" aria-hidden="true" />
                          <span className="rounded-md bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#005A7C] ring-1 ring-[#DCE3E8]">
                            অপঠিত
                          </span>
                        </>
                      )}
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
