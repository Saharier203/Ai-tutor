import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  FileText,
  Layers,
  ListChecks,
  Loader2,
  PlayCircle,
  RotateCw,
  TrendingUp,
} from 'lucide-react'
import EmptyStateCard from '../../components/EmptyStateCard'
import { ProgressRing, SectionHeading, StatCard, subjectIconFor } from '../../components/studentViz'
import { useAuth } from '../../app/AuthProvider'
import { usePageTitle } from '../../hooks/usePageTitle'
import {
  listChapters,
  listSubjects,
  listTopics,
} from '../../services/curriculumService'
import {
  DEMO_CHAPTER_STATS,
  DEMO_SUBJECT_STATS,
} from '../../mocks/demoHistoryData'
import type {
  ChapterRecord,
  SubjectRecord,
  TopicRecord,
} from '../../types/profile'
import { formatBanglaDate } from '../../utils/date'

export default function TopicDetailPage() {
  usePageTitle('টপিক | প্রস্তুতি')

  const { subjectId, chapterId, topicId } = useParams<{
    subjectId: string
    chapterId: string
    topicId: string
  }>()
  const { user } = useAuth()
  const classId = user?.onboarding.classId
  const curriculumVersionId = user?.onboarding.curriculumVersionId

  const [subject, setSubject] = useState<SubjectRecord | null>(null)
  const [chapter, setChapter] = useState<ChapterRecord | null>(null)
  const [topic, setTopic] = useState<TopicRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!subjectId || !chapterId || !topicId) {
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError('')

    const loadSubject =
      classId && curriculumVersionId
        ? listSubjects(classId, curriculumVersionId)
            .then((page) => {
              if (cancelled) return
              setSubject(page.items.find((item) => item.id === subjectId) ?? null)
            })
            .catch(() => {
              if (!cancelled) setSubject(null)
            })
        : Promise.resolve()

    const loadChapterAndTopic = listChapters(subjectId)
      .then(async (chapterPage) => {
        if (cancelled) return
        const foundChapter = chapterPage.items.find((item) => item.id === chapterId) ?? null
        setChapter(foundChapter)
        if (foundChapter === null) {
          setTopic(null)
          return
        }
        const topicPage = await listTopics(chapterId)
        if (cancelled) return
        setTopic(topicPage.items.find((item) => item.id === topicId) ?? null)
      })
      .catch(() => {
        if (cancelled) return
        setError('টপিকের তথ্য লোড করা যায়নি। আবার চেষ্টা করুন।')
      })

    Promise.allSettled([loadSubject, loadChapterAndTopic]).finally(() => {
      if (!cancelled) setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [subjectId, chapterId, topicId, classId, curriculumVersionId, reloadKey])

  const subjectLabel = subject ? subject.nameBn || subject.name : 'বিষয়'
  const chapterStat = chapter
    ? DEMO_CHAPTER_STATS.find((stat) => stat.chapterName === chapter.name)
    : undefined
  const subjectStat = subject
    ? DEMO_SUBJECT_STATS.find((stat) => stat.subjectName === subject.name)
    : undefined
  const demoPercent = chapterStat?.percent ?? subjectStat?.averagePercent ?? null
  const SubjectIcon = subject ? subjectIconFor(subject.name, subject.nameBn) : BookOpen

  return (
    <div className="space-y-5">
      <nav aria-label="ব্রেডক্রাম্ব" className="flex flex-wrap items-center gap-1 text-[12px] text-[#4F5B62]">
        <Link to="/subjects" className="font-semibold text-[#08749D] hover:text-[#026AA1]">
          সব বিষয়
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        {subjectId ? (
          <Link to={`/subjects/${subjectId}`} className="font-semibold text-[#08749D] hover:text-[#026AA1]">
            {subjectLabel}
          </Link>
        ) : (
          <span>বিষয়</span>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <span>{chapter ? chapter.nameBn || chapter.name : 'অধ্যায়'}</span>
        {topic && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-[#181C1F]">{topic.nameBn || topic.name}</span>
          </>
        )}
      </nav>

      {loading ? (
        <div className="flex items-center gap-2 rounded-xl border border-[#DCE3E8] bg-white p-5 text-[13px] text-[#4F5B62]">
          <Loader2 className="h-4 w-4 animate-spin" />
          টপিক লোড হচ্ছে...
        </div>
      ) : error ? (
        <div className="flex flex-col gap-3 rounded-xl border border-[#F0C7D0] bg-[#FFF7F8] p-5 text-[13px] text-[#8D2F46] sm:flex-row sm:items-center sm:justify-between">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="secondary-button h-10 w-fit shrink-0 px-4"
          >
            <RotateCw className="h-4 w-4" />
            আবার চেষ্টা করুন
          </button>
        </div>
      ) : !topic || !chapter ? (
        <EmptyStateCard
          icon={BookOpen}
          title="টপিকটি পাওয়া যায়নি"
          description="এই টপিকটি আর নেই, নিষ্ক্রিয় করা হয়েছে, অথবা লিংকটি ঠিক নয়। বিষয়ের পাতা থেকে আবার চেষ্টা করুন।"
          action={
            subjectId ? (
              <Link to={`/subjects/${subjectId}`} className="secondary-button h-11 px-4">
                <ArrowLeft className="h-4 w-4" />
                বিষয়ে ফিরুন
              </Link>
            ) : undefined
          }
        />
      ) : (
        <>
          <section className="rounded-xl border border-[#DCE3E8] bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex min-w-0 items-start gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
                  <SubjectIcon className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <p className="eyebrow">টপিক</p>
                  <h1 className="mt-1 text-[24px] font-bold leading-8 text-[#181C1F] sm:text-[28px]">
                    {topic.nameBn || topic.name}
                  </h1>
                  <p className="mt-1 text-[13px] text-[#4F5B62]">{topic.name}</p>
                  <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px] text-[#4F5B62]">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EFF7FC] px-2 py-1 font-semibold text-[#005A7C] ring-1 ring-[#DCE3E8]">
                      <Layers className="h-3.5 w-3.5 text-[#08749D]" />
                      {chapter.nameBn || chapter.name}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EFF7FC] px-2 py-1 font-semibold text-[#005A7C] ring-1 ring-[#DCE3E8]">
                      <BookOpen className="h-3.5 w-3.5 text-[#08749D]" />
                      {subjectLabel}
                      {subject ? ` · ${subject.name}` : ''}
                    </span>
                  </p>
                </div>
              </div>
              {demoPercent !== null && (
                <div className="flex shrink-0 flex-col items-center gap-1">
                  <ProgressRing percent={demoPercent} size={72} label="অগ্রগতি" />
                  <span className="text-[11px] font-semibold text-[#6B7A85]">
                    {chapterStat ? 'অধ্যায়ভিত্তিক গড়' : 'বিষয়ভিত্তিক গড়'}
                  </span>
                </div>
              )}
            </div>
          </section>

          <section className="space-y-4 rounded-xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
            <SectionHeading
              icon={ListChecks}
              title="এই টপিকের অগ্রগতি"
              action={
                <span className="rounded-md bg-[#EFF7FC] px-2 py-0.5 text-[11px] font-bold text-[#005A7C] ring-1 ring-[#DCE3E8]">
                  তথ্য
                </span>
              }
            />
            {demoPercent !== null ? (
              <div className={`grid gap-3 ${chapterStat && subjectStat ? 'sm:grid-cols-2' : 'sm:max-w-[340px]'}`}>
                <StatCard
                  icon={TrendingUp}
                  label={chapterStat ? 'অধ্যায়ভিত্তিক গড়' : 'বিষয়ভিত্তিক গড়'}
                  value={`${demoPercent}%`}
                  sublabel="ডেমো তথ্যের ভিত্তিতে"
                />
                {chapterStat && subjectStat && (
                  <StatCard
                    icon={BookOpen}
                    label="বিষয়ভিত্তিক গড়"
                    value={`${subjectStat.averagePercent}%`}
                    sublabel="ডেমো তথ্যের ভিত্তিতে"
                  />
                )}
              </div>
            ) : (
              <p className="text-[13px] text-[#4F5B62]">
                এই টপিকের জন্য এখনো কোনো অগ্রগতি নেই।
              </p>
            )}
            <p className="text-[12px] leading-5 text-[#4F5B62]">
              সর্বশেষ আপডেটের ভিত্তি: {formatBanglaDate('2026-12-10')}
            </p>
          </section>

          <section className="rounded-xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
            <SectionHeading icon={FileText} title="পড়ার উপকরণ" />
            <div className="mt-3 flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
                <BookOpen className="h-4 w-4" />
              </span>
              <p className="text-[13px] leading-6 text-[#4F5B62]">
                টপিকের বিস্তারিত পড়ার উপকরণ এখনো যুক্ত হয়নি। অনুশীলন পরীক্ষা দিয়ে
                এই টপিক থেকে শুরু করতে পারেন।
              </p>
            </div>
          </section>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              to={`/exams/new?subjectId=${subjectId}&chapterId=${chapterId}&topicId=${topicId}`}
              className="primary-button h-12 px-5"
            >
              <PlayCircle className="h-5 w-5" />
              এই টপিক থেকে অনুশীলন শুরু করুন
            </Link>
            <Link to={`/subjects/${subjectId}`} className="secondary-button h-12 px-5">
              <ArrowLeft className="h-4 w-4" />
              অধ্যায়ে ফিরুন
            </Link>
            <Link
              to="/learning"
              className="secondary-button h-12 px-5"
            >
              শেখার উপকরণ দেখুন
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </>
      )}
    </div>
  )
}
