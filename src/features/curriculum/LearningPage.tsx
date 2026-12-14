import { useMemo, useState } from 'react'
import {
  Bookmark,
  BookOpen,
  Clock,
  PlayCircle,
  Search,
  X,
} from 'lucide-react'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
import EmptyStateCard from '../../components/EmptyStateCard'
import { usePageTitle } from '../../hooks/usePageTitle'
import { DEMO_BOOKS, type DemoBook } from '../../mocks/demoLearningData'
import { readJson, writeJson } from '../../utils/storage'

const BOOKMARKS_KEY = 'demo-learning:bookmarks'
const PROGRESS_KEY = 'demo-learning:progress'

export default function LearningPage() {
  usePageTitle('শিক্ষা উপকরণ (ডেমো প্রিভিউ) | প্রস্তুতি')

  const [query, setQuery] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [bookmarks, setBookmarks] = useState<string[]>(() => readJson<string[]>(BOOKMARKS_KEY) ?? [])
  const [progress, setProgress] = useState<Record<string, number>>(
    () => readJson<Record<string, number>>(PROGRESS_KEY) ?? {},
  )
  const [readerBookId, setReaderBookId] = useState<string | null>(null)
  const [readerChapter, setReaderChapter] = useState('')

  const subjectOptions = [...new Set(DEMO_BOOKS.map((book) => book.subjectName))]

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return DEMO_BOOKS.filter((book) => {
      if (subjectFilter !== 'all' && book.subjectName !== subjectFilter) return false
      if (term === '') return true
      return (
        book.titleBn.toLowerCase().includes(term) ||
        book.titleEn.toLowerCase().includes(term) ||
        book.subjectNameBn.includes(term) ||
        book.subjectName.toLowerCase().includes(term)
      )
    })
  }, [query, subjectFilter])

  function progressFor(book: DemoBook): number {
    return progress[book.id] ?? book.seedProgress
  }

  const continueBook =
    [...DEMO_BOOKS]
      .map((book) => ({ book, value: progressFor(book) }))
      .filter((entry) => entry.value > 0)
      .sort((a, b) => b.value - a.value)[0]?.book ?? null

  const readerBook = DEMO_BOOKS.find((book) => book.id === readerBookId) ?? null
  const readerChapterTitle =
    readerBook?.chapters.find((chapter) => chapter === readerChapter) ??
    readerBook?.chapters[0] ??
    ''

  function toggleBookmark(bookId: string) {
    setBookmarks((previous) => {
      const next = previous.includes(bookId)
        ? previous.filter((id) => id !== bookId)
        : [...previous, bookId]
      writeJson(BOOKMARKS_KEY, next)
      return next
    })
  }

  function openReader(book: DemoBook) {
    setReaderBookId(book.id)
    setReaderChapter(book.chapters[0] ?? '')
  }

  function saveProgress(bookId: string, value: number) {
    setProgress((previous) => {
      const next = { ...previous, [bookId]: value }
      writeJson(PROGRESS_KEY, next)
      return next
    })
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">শিক্ষা উপকরণ</p>
        <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
          বই ও পড়ার উপকরণ
        </h1>
        <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4F5B62]">
          বিষয় অনুযায়ী ডেমো বই বেছে পড়ুন। বুকমার্ক ও পড়ার অগ্রগতি এই
          ব্রাউজারে সংরক্ষিত থাকে (ডেমো)।
        </p>
      </div>

      <DemoPreviewBanner />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">বই খুঁজুন</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4F5B62]" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="বইয়ের নাম বা বিষয় লিখে খুঁজুন…"
            className="w-full rounded-lg border border-[#DCE3E8] bg-white py-2.5 pl-9 pr-3 text-[14px] text-[#181C1F] outline-none focus:border-[#08749D]"
          />
        </label>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="বিষয় ফিল্টার">
          <button
            type="button"
            onClick={() => setSubjectFilter('all')}
            aria-pressed={subjectFilter === 'all'}
            className={`h-9 rounded-lg px-3 text-[12px] font-semibold transition-colors ${
              subjectFilter === 'all'
                ? 'bg-[#08749D] text-white'
                : 'border border-[#DCE3E8] bg-white text-[#4F5B62] hover:text-[#08749D]'
            }`}
          >
            সব বিষয়
          </button>
          {subjectOptions.map((name) => {
            const book = DEMO_BOOKS.find((item) => item.subjectName === name)
            return (
              <button
                key={name}
                type="button"
                onClick={() => setSubjectFilter(name)}
                aria-pressed={subjectFilter === name}
                className={`h-9 rounded-lg px-3 text-[12px] font-semibold transition-colors ${
                  subjectFilter === name
                    ? 'bg-[#08749D] text-white'
                    : 'border border-[#DCE3E8] bg-white text-[#4F5B62] hover:text-[#08749D]'
                }`}
              >
                {book?.subjectNameBn ?? name}
              </button>
            )
          })}
        </div>
      </div>

      {continueBook && (
        <section className="flex flex-col gap-3 rounded-2xl border border-[#D5E6EF] bg-[#EFF7FC] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="flex items-center gap-1.5 text-[12px] font-bold text-[#005A7C]">
              <Clock className="h-3.5 w-3.5" />
              পড়া চালিয়ে যান (ডেমো)
            </p>
            <p className="mt-1 text-[15px] font-semibold text-[#181C1F]">
              {continueBook.titleBn}
            </p>
            <div className="mt-2 h-2 w-48 overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-[#08749D]"
                style={{ width: `${progressFor(continueBook)}%` }}
              />
            </div>
            <p className="mt-1 text-[12px] text-[#4F5B62]">
              {progressFor(continueBook)}% শেষ (ডেমো অগ্রগতি)
            </p>
          </div>
          <button
            type="button"
            onClick={() => openReader(continueBook)}
            className="primary-button h-11 w-fit shrink-0 px-4"
          >
            <PlayCircle className="h-4 w-4" />
            পড়া শুরু করুন
          </button>
        </section>
      )}

      {filtered.length === 0 ? (
        <EmptyStateCard
          icon={BookOpen}
          title="কোনো ডেমো বই মিলছে না"
          description="খোঁজ বা ফিল্টার বদলে আবার চেষ্টা করুন।"
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setSubjectFilter('all')
              }}
              className="secondary-button h-10 px-4"
            >
              ফিল্টার পরিষ্কার করুন
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((book) => {
            const value = progressFor(book)
            const isBookmarked = bookmarks.includes(book.id)
            return (
              <article
                key={book.id}
                className="overflow-hidden rounded-2xl border border-[#DCE3E8] bg-white"
              >
                <div
                  className="flex h-32 flex-col justify-between p-4 text-white"
                  style={{ background: book.color }}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span>প্রস্তুতি</span>
                    <span className="rounded bg-white/20 px-2 py-0.5 font-bold">
                      {book.levelBn} · ডেমো
                    </span>
                  </div>
                  <p className="text-[19px] font-bold leading-6">{book.titleBn}</p>
                </div>
                <div className="p-4">
                  <p className="text-[13px] font-medium text-[#181C1F]">{book.titleEn}</p>
                  <p className="mt-0.5 text-[12px] text-[#4F5B62]">
                    {book.subjectNameBn} · {book.chapters.length}টি অধ্যায় · {book.pages} পৃষ্ঠা
                  </p>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#EEF1F4]">
                    <div
                      className="h-full rounded-full bg-[#08749D]"
                      style={{ width: `${value}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-[#4F5B62]">{value}% পড়া হয়েছে (ডেমো)</p>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openReader(book)}
                      className="primary-button h-9 flex-1 px-3 text-[12px]"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      পড়ুন
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(book.id)}
                      aria-pressed={isBookmarked}
                      aria-label={isBookmarked ? 'বুকমার্ক সরান' : 'বুকমার্ক করুন'}
                      className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                        isBookmarked
                          ? 'border-[#E5A100] bg-[#FFF8E6] text-[#7A5B00]'
                          : 'border-[#DCE3E8] text-[#4F5B62] hover:text-[#08749D]'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-[#E5A100] text-[#E5A100]' : ''}`} />
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {readerBook && (
        <section
          aria-labelledby="reader-heading"
          className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">ডেমো রিডার</p>
              <h2 id="reader-heading" className="mt-1 text-[20px] font-bold text-[#181C1F]">
                {readerBook.titleBn}
              </h2>
              <p className="text-[12px] text-[#4F5B62]">
                {readerBook.subjectNameBn} · {readerBook.pages} পৃষ্ঠা (ডেমো)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setReaderBookId(null)}
              aria-label="রিডার বন্ধ করুন"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DCE3E8] text-[#4F5B62] transition-colors hover:text-[#B83B58]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="অধ্যায়সমূহ">
            {readerBook.chapters.map((chapter) => (
              <button
                key={chapter}
                type="button"
                onClick={() => setReaderChapter(chapter)}
                aria-pressed={readerChapterTitle === chapter}
                className={`h-9 rounded-lg px-3 text-[12px] font-semibold transition-colors ${
                  readerChapterTitle === chapter
                    ? 'bg-[#08749D] text-white'
                    : 'border border-[#DCE3E8] bg-white text-[#4F5B62] hover:text-[#08749D]'
                }`}
              >
                {chapter}
              </button>
            ))}
          </div>

          <div className="mt-4 space-y-3 text-[14px] leading-7 text-[#333333]">
            <h3 className="text-[16px] font-bold text-[#181C1F]">{readerChapterTitle}</h3>
            <p>
              এই অধ্যায়ে ({readerChapterTitle}) মূল ধারণাগুলো ধাপে ধাপে সাজানো
              হয়েছে। প্রথমে সংজ্ঞা ও মূল সূত্রগুলো ভালো করে বুঝে নিন, তারপর
              উদাহরণের মাধ্যমে নিজে নিজে অনুশীলন করুন। (ডেমো পাঠ — প্রকৃত বইয়ের
              বিষয়বস্তু নয়।)
            </p>
            <p>
              পড়ার সময় প্রতিটি ধারণা নিজের ভাষায় এক লাইনে লিখে রাখুন। শেষে
              অধ্যায়ের মূল পয়েন্টগুলো আবার দেখে নিন এবং অনুশীলন পরীক্ষা দিয়ে
              যাচাই করুন। (ডেমো পাঠ)
            </p>
          </div>

          <label className="mt-5 block">
            <span className="mb-1.5 flex items-center justify-between text-[12px] font-semibold text-[#181C1F]">
              পড়ার অগ্রগতি
              <span className="text-[#08749D]">{progressFor(readerBook)}%</span>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={progressFor(readerBook)}
              onChange={(event) => saveProgress(readerBook.id, Number(event.target.value))}
              aria-label="পড়ার অগ্রগতি"
              className="w-full accent-[#08749D]"
            />
            <span className="mt-1 block text-[11px] text-[#4F5B62]">
              অগ্রগতি এই ব্রাউজারে সংরক্ষিত থাকে (ডেমো)।
            </span>
          </label>
        </section>
      )}
    </div>
  )
}
