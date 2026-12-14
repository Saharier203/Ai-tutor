import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ListOrdered,
  Loader2,
  PlayCircle,
  RotateCw,
} from 'lucide-react'
import EmptyStateCard from '../../components/EmptyStateCard'
import { useAuth } from '../../app/AuthProvider'
import { usePageTitle } from '../../hooks/usePageTitle'
import { listChapters, listSubjects, listTopics } from '../../services/curriculumService'
import { DEMO_CHAPTER_STATS } from '../../mocks/demoHistoryData'
import type { ChapterRecord, SubjectRecord, TopicRecord } from '../../types/profile'

export default function SubjectDetailPage() {
  const { subjectId } = useParams<{ subjectId: string }>()
  const { user } = useAuth()
  usePageTitle('বিষয় | প্রস্তুতি')

  const classId = user?.onboarding.classId
  const curriculumVersionId = user?.onboarding.curriculumVersionId

  const [subject, setSubject] = useState<SubjectRecord | null>(null)
  const [chapters, setChapters] = useState<ChapterRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [openChapters, setOpenChapters] = useState<Set<string>>(new Set())
  const [topicsByChapter, setTopicsByChapter] = useState<Record<string, TopicRecord[]>>({})
  const [topicsLoading, setTopicsLoading] = useState<Record<string, boolean>>({})
  const [topicsFailed, setTopicsFailed] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (!subjectId) {
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError('')

    const loadSubjectTitle =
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

    const loadChapters = listChapters(subjectId)
      .then((page) => {
        if (cancelled) return
        setChapters(page.items)
      })
      .catch(() => {
        if (cancelled) return
        setError('অধ্যায়ের তালিকা লোড করা যায়নি। আবার চেষ্টা করুন।')
      })

    Promise.allSettled([loadSubjectTitle, loadChapters]).finally(() => {
      if (!cancelled) setLoading(false)
    })

    return () => {
      cancelled = true
    }
  }, [subjectId, classId, curriculumVersionId, reloadKey])

  async function fetchTopics(chapter: ChapterRecord) {
    setTopicsLoading((current) => ({ ...current, [chapter.id]: true }))
    setTopicsFailed((current) => ({ ...current, [chapter.id]: false }))
    try {
      const page = await listTopics(chapter.id)
      setTopicsByChapter((current) => ({ ...current, [chapter.id]: page.items }))
    } catch {
      setTopicsFailed((current) => ({ ...current, [chapter.id]: true }))
    } finally {
      setTopicsLoading((current) => ({ ...current, [chapter.id]: false }))
    }
  }

  function toggleChapter(chapter: ChapterRecord) {
    const isOpen = openChapters.has(chapter.id)
    setOpenChapters((current) => {
      const next = new Set(current)
      if (isOpen) next.delete(chapter.id)
      else next.add(chapter.id)
      return next
    })

    if (isOpen || topicsByChapter[chapter.id] !== undefined) return
    void fetchTopics(chapter)
  }

  const subjectTitle = subject ? subject.nameBn || subject.name : 'বিষয়'

  return (
    <div className="space-y-5">
      <div>
        <Link
          to="/subjects"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#08749D] hover:text-[#026AA1]"
        >
          <ArrowLeft className="h-4 w-4" />
          সব বিষয়
        </Link>
        <p className="eyebrow mt-3">বিষয়</p>
        <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
          {subjectTitle}
        </h1>
        {subject && (
          <p className="mt-1 text-[13px] text-[#4F5B62]">{subject.name}</p>
        )}
        <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4F5B62]">
          অধ্যায় বেছে নিলে তার টপিকগুলো দেখা যাবে।
        </p>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 rounded-2xl border border-[#DCE3E8] bg-white p-5 text-[13px] text-[#4F5B62]">
          <Loader2 className="h-4 w-4 animate-spin" />
          অধ্যায় লোড হচ্ছে...
        </div>
      ) : error ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#F0C7D0] bg-[#FFF7F8] p-5 text-[13px] text-[#8D2F46] sm:flex-row sm:items-center sm:justify-between">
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
      ) : chapters.length > 0 ? (
        <div className="space-y-3">
          {chapters.map((chapter, index) => {
            const isOpen = openChapters.has(chapter.id)
            const topics = topicsByChapter[chapter.id]
            const demoChapterStat = DEMO_CHAPTER_STATS.find(
              (stat) => stat.chapterName === chapter.name,
            )
            return (
              <section
                key={chapter.id}
                className="rounded-2xl border border-[#DCE3E8] bg-white"
              >
                <button
                  type="button"
                  onClick={() => void toggleChapter(chapter)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left sm:p-5"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EFF7FC] text-[13px] font-bold text-[#08749D]">
                      {index + 1}
                    </span>
                    <span>
                      <span className="block text-[15px] font-semibold text-[#181C1F]">
                        {chapter.nameBn || chapter.name}
                      </span>
                      {demoChapterStat && (
                        <span className="mt-0.5 block text-[11px] font-semibold text-[#08749D]">
                          ডেমো অগ্রগতি {demoChapterStat.percent}%
                        </span>
                      )}
                      <span className="block text-[12px] text-[#4F5B62]">
                        {chapter.name}
                      </span>
                    </span>
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#4F5B62] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-[#EEF1F4] px-4 py-4 sm:px-5">
                    <div className="mb-3">
                      <Link
                        to={`/exams/new?subjectId=${subjectId}&chapterId=${chapter.id}`}
                        className="secondary-button h-9 px-3 text-[12px]"
                      >
                        <PlayCircle className="h-4 w-4" />
                        এই অধ্যায় থেকে অনুশীলন করুন
                      </Link>
                    </div>
                    {topicsLoading[chapter.id] ? (
                      <p className="flex items-center gap-2 text-[13px] text-[#4F5B62]">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        টপিক লোড হচ্ছে...
                      </p>
                    ) : topicsFailed[chapter.id] ? (
                      <div className="flex flex-col gap-2 text-[13px] text-[#8D2F46] sm:flex-row sm:items-center sm:justify-between">
                        <p>টপিক লোড করা যায়নি।</p>
                        <button
                          type="button"
                          onClick={() => void fetchTopics(chapter)}
                          className="secondary-button h-9 w-fit shrink-0 px-3"
                        >
                          <RotateCw className="h-4 w-4" />
                          আবার চেষ্টা করুন
                        </button>
                      </div>
                    ) : topics && topics.length > 0 ? (
                      <ol className="space-y-2">
                        {topics.map((topic, topicIndex) => (
                          <li key={topic.id}>
                            <Link
                              to={`/subjects/${subjectId}/chapters/${chapter.id}/topics/${topic.id}`}
                              className="flex items-start gap-2.5 rounded-lg border border-[#EEF1F4] bg-[#F7F9FD] px-3 py-2.5 transition-colors hover:border-[#A9CADB]"
                            >
                              <ListOrdered className="mt-0.5 h-4 w-4 shrink-0 text-[#08749D]" />
                              <span>
                                <span className="block text-[13px] font-medium text-[#181C1F]">
                                  {topicIndex + 1}. {topic.nameBn || topic.name}
                                </span>
                                <span className="block text-[12px] text-[#4F5B62]">
                                  {topic.name}
                                </span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ol>
                    ) : (
                      <p className="text-[13px] text-[#4F5B62]">
                        এই অধ্যায়ে এখনো কোনো টপিক যোগ করা হয়নি।
                      </p>
                    )}
                  </div>
                )}
              </section>
            )
          })}
        </div>
      ) : (
        <EmptyStateCard
          icon={BookOpen}
          title="এখনো কোনো অধ্যায় যোগ করা হয়নি"
          description="এই বিষয়ের জন্য প্রশাসন এখনো কোনো অধ্যায় যোগ করেনি। অধ্যায় যোগ হলে এখানে দেখা যাবে।"
        />
      )}
    </div>
  )
}
