import { useMemo, useState } from 'react'
import {
  Bookmark,
  BookOpen,
  Clock,
  FileText,
  PlayCircle,
  Search,
  X,
} from 'lucide-react'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
import EmptyStateCard from '../../components/EmptyStateCard'
import { ScoreBar, StatCard, subjectIconFor } from '../../components/studentViz'
import { usePageTitle } from '../../hooks/usePageTitle'
import { DEMO_BOOKS, type DemoBook } from '../../mocks/demoLearningData'
import { readJson, writeJson } from '../../utils/storage'

const BOOKMARKS_KEY = 'demo-learning:bookmarks'
const PROGRESS_KEY = 'demo-learning:progress'

export default function LearningPage() {
  usePageTitle('শিক্ষা উপকরণ | প্রস্তুতি')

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

  const inProgressCount = DEMO_BOOKS.filter((book) => {
    const value = progressFor(book)
    return value > 0 && value < 100
  }).length
  const bookmarkedCount = DEMO_BOOKS.filter((book) => bookmarks.includes(book.id)).length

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
          বিষয় অনুযায়ী বই বেছে পড়ুন। বুকমার্ক ও পড়ার অগ্রগতি এই
          ব্রাউজারে সংরক্ষিত থাকে।
        </p>
      </div>

      <DemoPreviewBanner />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard icon={BookOpen} label="মোট বই" value={String(DEMO_BOOKS.length)} />
        <StatCard icon={Clock} label="পড়া চলছে" value={String(inProgressCount)} />
        <StatCard icon={Bookmark} label="বুকমার্ক" value={String(bookmarkedCount)} />
      </div>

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
        <section className="flex flex-col gap-3 rounded-xl border border-[#A9CADB] bg-[#EFF7FC] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[12px] font-bold text-[#005A7C]">
              <Clock className="h-3.5 w-3.5" />
              পড়া চালিয়ে যান
            </p>
            <p className="mt-1 text-[15px] font-semibold text-[#181C1F]">
              {continueBook.titleBn}
            </p>
            <div className="mt-2 max-w-[280px]">
              <ScoreBar percent={progressFor(continueBook)} />
            </div>
            <p className="mt-1 text-[12px] tabular-nums text-[#4F5B62]">
              {progressFor(continueBook)}% শেষ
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
          title="কোনো বই মিলছে না"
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
            const BookIcon = subjectIconFor(book.subjectName, book.subjectNameBn)
            return (
              <article
                key={book.id}
                className="overflow-hidden rounded-xl border border-[#DCE3E8] bg-white transition-all hover:-translate-y-0.5 hover:border-[#A9CADB] hover:shadow-[0_6px_16px_rgba(24,28,31,0.06)]"
              >
                <div className="flex h-32 flex-col justify-between border-b border-[#DCE3E8] bg-[#EFF7FC] p-4">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#08749D] ring-1 ring-[#DCE3E8]">
                      <BookIcon className="h-5 w-5" />
                    </span>
                    <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-[#005A7C] ring-1 ring-[#DCE3E8]">
                      {book.levelBn}
                    </span>
                  </div>
                  <p className="text-[17px] font-bold leading-6 text-[#181C1F]">{book.titleBn}</p>
                </div>
                <div className="p-4">
                  <p className="text-[13px] font-medium text-[#181C1F]">{book.titleEn}</p>
                  <p className="mt-0.5 text-[12px] tabular-nums text-[#4F5B62]">
                    {book.subjectNameBn} · {book.chapters.length}টি অধ্যায় · {book.pages} পৃষ্ঠা
                  </p>
                  {value > 0 ? (
                    <>
                      <div className="mt-3">
                        <ScoreBar percent={value} />
                      </div>
                      <p className="mt-1.5 text-[11px] tabular-nums text-[#4F5B62]">
                        {value}% পড়া হয়েছে
                      </p>
                    </>
                  ) : (
                    <p className="mt-3 text-[11px] tabular-nums text-[#4F5B62]">
                      {value}% পড়া হয়েছে
                    </p>
                  )}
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
                          ? 'border-[#A9CADB] bg-[#EFF7FC] text-[#08749D]'
                          : 'border-[#DCE3E8] text-[#4F5B62] hover:text-[#08749D]'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-[#08749D]' : ''}`} />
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
          className="rounded-xl border border-[#DCE3E8] bg-white p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="eyebrow">রিডার</p>
              <h2 id="reader-heading" className="mt-1 text-[20px] font-bold text-[#181C1F]">
                {readerBook.titleBn}
              </h2>
              <p className="text-[12px] tabular-nums text-[#4F5B62]">
                {readerBook.subjectNameBn} · {readerBook.pages} পৃষ্ঠা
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

          <div className="mt-4">
            <div className="flex items-center justify-between gap-2 text-[12px] font-semibold text-[#181C1F]">
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-[#08749D]" />
                পড়ার অগ্রগতি
              </span>
              <span className="tabular-nums text-[#08749D]">{progressFor(readerBook)}%</span>
            </div>
            <div className="mt-1.5">
              <ScoreBar percent={progressFor(readerBook)} />
            </div>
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
              উদাহরণের মাধ্যমে নিজে নিজে অনুশীলন করুন।
            </p>
            <p>
              পড়ার সময় প্রতিটি ধারণা নিজের ভাষায় এক লাইনে লিখে রাখুন। শেষে
              অধ্যায়ের মূল পয়েন্টগুলো আবার দেখে নিন এবং অনুশীলন পরীক্ষা দিয়ে
              যাচাই করুন।
            </p>
          </div>

          <label className="mt-5 block">
            <span className="mb-1.5 flex items-center justify-between text-[12px] font-semibold text-[#181C1F]">
              পড়ার অগ্রগতি
              <span className="tabular-nums text-[#08749D]">{progressFor(readerBook)}%</span>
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
              অগ্রগতি এই ব্রাউজারে সংরক্ষিত থাকে।
            </span>
          </label>
        </section>
      )}
    </div>
  )
}
