import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  CheckCircle2,
  FileText,
  Info,
  ListChecks,
  Loader2,
  PlayCircle,
} from 'lucide-react'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
import { useAuth } from '../../app/AuthProvider'
import { usePageTitle } from '../../hooks/usePageTitle'
import { listChapters, listSubjects, listTopics } from '../../services/curriculumService'
import { DEMO_EXAM_CATALOG } from '../../mocks/demoQuestionBank'
import type { ChapterRecord, SubjectRecord, TopicRecord } from '../../types/profile'

type SetupMode = 'loading' | 'real' | 'demo'
type ExamTypeChoice = 'mcq' | 'written'

interface SubjectOption {
  name: string
  nameBn: string
  realId: string | null
}

interface ChapterOption {
  name: string
  nameBn: string
  realId: string | null
  demoTopics: string[]
}

const selectClass =
  'w-full rounded-lg border border-[#DCE3E8] bg-white px-3 py-2.5 text-[14px] text-[#181C1F] outline-none focus:border-[#08749D]'

export default function NewExamPage() {
  usePageTitle('নতুন পরীক্ষা (ডেমো) | প্রস্তুতি')

  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const classId = user?.onboarding.classId
  const curriculumVersionId = user?.onboarding.curriculumVersionId

  const [mode, setMode] = useState<SetupMode>('loading')
  const [subjects, setSubjects] = useState<SubjectOption[]>([])
  const [chapters, setChapters] = useState<ChapterOption[]>([])
  const [topics, setTopics] = useState<string[]>([])
  const [examType, setExamType] = useState<ExamTypeChoice>('mcq')
  const [subjectName, setSubjectName] = useState('')
  const [chapterName, setChapterName] = useState('')
  const [topicName, setTopicName] = useState('')
  const [count, setCount] = useState(10)

  // Load real subjects when the student's selection exists; otherwise the
  // labelled demo catalogue. Preselection arrives via query params from
  // subject/topic pages (?subjectId=&chapterId=&topicId=) or retries (?demoSubject=).
  useEffect(() => {
    let cancelled = false

    async function load() {
      if (classId && curriculumVersionId) {
        try {
          const page = await listSubjects(classId, curriculumVersionId)
          if (cancelled) return
          if (page.items.length > 0) {
            setMode('real')
            setSubjects(
              page.items.map((item: SubjectRecord) => ({
                name: item.name,
                nameBn: item.nameBn,
                realId: item.id,
              })),
            )
            return
          }
        } catch {
          if (cancelled) return
        }
      }
      if (cancelled) return
      setMode('demo')
      setSubjects(
        DEMO_EXAM_CATALOG.map((item) => ({
          name: item.name,
          nameBn: item.nameBn,
          realId: null,
        })),
      )
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [classId, curriculumVersionId])

  const selectedSubject = subjects.find((item) => item.name === subjectName) ?? null

  useEffect(() => {
    if (mode === 'loading' || subjects.length === 0) return
    const wantedId = searchParams.get('subjectId')
    const wantedDemoSubject = searchParams.get('demoSubject')
    const byId = wantedId ? subjects.find((item) => item.realId === wantedId) : undefined
    const byName = wantedDemoSubject
      ? subjects.find((item) => item.name === wantedDemoSubject)
      : undefined
    const next = byId ?? byName ?? subjects[0]
    if (next && next.name !== subjectName) setSubjectName(next.name)
    // Run once when options arrive; user changes afterwards are manual.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, subjects])

  useEffect(() => {
    if (mode === 'loading' || !selectedSubject) {
      setChapters([])
      return
    }
    let cancelled = false
    const subject = selectedSubject

    async function loadChapters() {
      if (mode === 'real' && subject.realId) {
        try {
          const page = await listChapters(subject.realId)
          if (cancelled) return
          setChapters(
            page.items.map((item: ChapterRecord) => ({
              name: item.name,
              nameBn: item.nameBn,
              realId: item.id,
              demoTopics: [],
            })),
          )
          return
        } catch {
          if (cancelled) return
        }
      }
      if (cancelled) return
      const demo = DEMO_EXAM_CATALOG.find((item) => item.name === subject.name)
      setChapters(
        (demo?.chapters ?? []).map((item) => ({
          name: item.name,
          nameBn: item.nameBn,
          realId: null,
          demoTopics: [...item.topics],
        })),
      )
    }

    void loadChapters()
    return () => {
      cancelled = true
    }
  }, [mode, selectedSubject])

  const selectedChapter = chapters.find((item) => item.name === chapterName) ?? null

  useEffect(() => {
    if (chapters.length === 0) return
    const wantedId = searchParams.get('chapterId')
    const byId = wantedId ? chapters.find((item) => item.realId === wantedId) : undefined
    const next = byId ?? chapters[0]
    if (next && next.name !== chapterName) setChapterName(next.name)
    // Run when the chapter list changes; manual selection afterwards wins.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapters])

  useEffect(() => {
    if (!selectedChapter) {
      setTopics([])
      setTopicName('')
      return
    }
    let cancelled = false
    const chapter = selectedChapter

    async function loadTopics() {
      if (mode === 'real' && chapter.realId) {
        try {
          const page = await listTopics(chapter.realId)
          if (cancelled) return
          setTopics(page.items.map((item: TopicRecord) => item.name))
          return
        } catch {
          if (cancelled) return
        }
      }
      if (cancelled) return
      setTopics(chapter.demoTopics)
    }

    void loadTopics()
    return () => {
      cancelled = true
    }
  }, [mode, selectedChapter])

  useEffect(() => {
    const wantedTopic = searchParams.get('topicId')
    if (!wantedTopic || topics.length === 0) return
    // topicId arrives as a real topic id from topic pages; demo topics are
    // matched by name. Real-id preselection resolves to "all topics" here
    // when names do not match — the chapter preselection still applies.
    if (topics.includes(wantedTopic)) setTopicName(wantedTopic)
  }, [topics, searchParams])

  const subjectBn =
    selectedSubject?.nameBn || subjects.find((item) => item.name === subjectName)?.nameBn || subjectName
  const chapterBn =
    selectedChapter?.nameBn || chapters.find((item) => item.name === chapterName)?.nameBn || chapterName

  function handleStart() {
    if (!subjectName || !chapterName) return
    const params = new URLSearchParams({
      subject: subjectName,
      subjectBn,
      chapter: chapterName,
      chapterBn,
    })
    if (topicName) params.set('topic', topicName)
    if (examType === 'mcq') {
      params.set('count', String(count))
      navigate(`/exams/session?${params.toString()}`)
    } else {
      navigate(`/exams/written?${params.toString()}`)
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">নতুন পরীক্ষা</p>
        <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
          অনুশীলন পরীক্ষা সাজান
        </h1>
        <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4F5B62]">
          বিষয় ও অধ্যায় বেছে পরীক্ষা শুরু করুন। প্রশ্নগুলো এখন ডেমো ব্যাংক থেকে
          আসে — প্রকৃত স্কোর সংরক্ষিত হয় না।
        </p>
      </div>

      <DemoPreviewBanner />

      {mode === 'loading' ? (
        <div className="flex items-center gap-2 rounded-2xl border border-[#DCE3E8] bg-white p-5 text-[13px] text-[#4F5B62]">
          <Loader2 className="h-4 w-4 animate-spin" />
          বিষয়ের তালিকা লোড হচ্ছে...
        </div>
      ) : (
        <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
          <div className="space-y-5">
            <fieldset>
              <legend className="text-[14px] font-semibold text-[#181C1F]">
                পরীক্ষার ধরন
              </legend>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setExamType('mcq')}
                  aria-pressed={examType === 'mcq'}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    examType === 'mcq'
                      ? 'border-[#08749D] bg-[#EFF7FC]'
                      : 'border-[#DCE3E8] bg-white hover:border-[#A9CADB]'
                  }`}
                >
                  <span className="flex items-center gap-2 text-[14px] font-bold text-[#181C1F]">
                    <ListChecks className="h-5 w-5 text-[#08749D]" />
                    MCQ পরীক্ষা
                    {examType === 'mcq' && <CheckCircle2 className="h-4 w-4 text-[#157363]" />}
                  </span>
                  <span className="mt-1 block text-[12px] leading-5 text-[#4F5B62]">
                    বহুনির্বাচনী প্রশ্ন, টাইমার ও তাৎক্ষণিক ডেমো স্কোর।
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setExamType('written')}
                  aria-pressed={examType === 'written'}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    examType === 'written'
                      ? 'border-[#08749D] bg-[#EFF7FC]'
                      : 'border-[#DCE3E8] bg-white hover:border-[#A9CADB]'
                  }`}
                >
                  <span className="flex items-center gap-2 text-[14px] font-bold text-[#181C1F]">
                    <FileText className="h-5 w-5 text-[#08749D]" />
                    লিখিত পরীক্ষা
                    <span className="rounded-md bg-[#FFF3D6] px-2 py-0.5 text-[11px] font-bold text-[#7A5B00]">
                      ডেমো
                    </span>
                    {examType === 'written' && <CheckCircle2 className="h-4 w-4 text-[#157363]" />}
                  </span>
                  <span className="mt-1 block text-[12px] leading-5 text-[#4F5B62]">
                    খাতায় লিখে ছবি আপলোড করুন; মূল্যায়ন সিমুলেশন দেখানো হবে।
                  </span>
                </button>
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-[13px] font-semibold text-[#181C1F]">
                  বিষয় <span aria-hidden="true" className="text-[#B83B58]">*</span>
                </span>
                <select
                  className={selectClass}
                  value={subjectName}
                  onChange={(event) => {
                    setSubjectName(event.target.value)
                    setChapterName('')
                    setTopicName('')
                  }}
                >
                  {subjects.map((item) => (
                    <option key={`${item.realId ?? 'demo'}-${item.name}`} value={item.name}>
                      {item.nameBn || item.name} ({item.name})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-[13px] font-semibold text-[#181C1F]">
                  অধ্যায় <span aria-hidden="true" className="text-[#B83B58]">*</span>
                </span>
                <select
                  className={selectClass}
                  value={chapterName}
                  onChange={(event) => {
                    setChapterName(event.target.value)
                    setTopicName('')
                  }}
                  disabled={chapters.length === 0}
                >
                  {chapters.length === 0 && <option value="">(অধ্যায় নেই)</option>}
                  {chapters.map((item) => (
                    <option key={`${item.realId ?? 'demo'}-${item.name}`} value={item.name}>
                      {item.nameBn || item.name} ({item.name})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-[13px] font-semibold text-[#181C1F]">
                  টপিক (ঐচ্ছিক)
                </span>
                <select
                  className={selectClass}
                  value={topicName}
                  onChange={(event) => setTopicName(event.target.value)}
                  disabled={topics.length === 0}
                >
                  <option value="">সব টপিক</option>
                  {topics.map((topic) => (
                    <option key={topic} value={topic}>
                      {topic}
                    </option>
                  ))}
                </select>
              </label>

              {examType === 'mcq' && (
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-semibold text-[#181C1F]">
                    প্রশ্ন সংখ্যা (ডেমো)
                  </span>
                  <select
                    className={selectClass}
                    value={count}
                    onChange={(event) => setCount(Number(event.target.value))}
                  >
                    {[5, 10, 15, 20].map((value) => (
                      <option key={value} value={value}>
                        {value}টি প্রশ্ন
                      </option>
                    ))}
                  </select>
                  <span className="mt-1 block text-[11px] text-[#4F5B62]">
                    ডেমো ব্যাংকে প্রতি বিষয়ে ৬টি প্রশ্ন আছে; এর বেশি চাইলে যতগুলো
                    আছে ততগুলোই আসবে।
                  </span>
                </label>
              )}
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-[#DCE3E8] bg-[#F7F9FD] p-4 text-[13px] leading-6 text-[#4F5B62]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#08749D]" />
              {examType === 'mcq' ? (
                <span>
                  নির্দেশনা: প্রতি প্রশ্নের জন্য প্রায় ১ মিনিট। প্রশ্ন প্যালেট
                  থেকে যেকোনো প্রশ্নে যেতে পারবেন, "রিভিউয়ের জন্য চিহ্নিত" করে
                  পরে ফিরে আসতে পারবেন। জমা দেওয়ার আগে নিশ্চিতকরণ দেখানো হবে।
                  এই ডেমো স্কোরটি সংরক্ষিত হয় না — প্রকৃত ফলাফল নয়।
                </span>
              ) : (
                <span>
                  নির্দেশনা: লিখিত প্রশ্ন খাতায় লিখে ছবি তুলুন বা আপলোড করুন,
                  প্রিভিউ ঘুরিয়ে দেখে জমা দিন। মূল্যায়ন ও AI মতামত এখানে
                  সিমুলেশন — প্রকৃত মূল্যায়ন নয়।
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleStart}
              disabled={!subjectName || !chapterName}
              className="primary-button h-12 w-full px-6 sm:w-auto"
            >
              <PlayCircle className="h-5 w-5" />
              {examType === 'mcq' ? 'MCQ পরীক্ষা শুরু করুন' : 'লিখিত পরীক্ষা শুরু করুন'}
            </button>
          </div>
        </section>
      )}
    </div>
  )
}
