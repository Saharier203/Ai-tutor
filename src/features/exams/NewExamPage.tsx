import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Atom,
  BookOpen,
  Calculator,
  Camera,
  Check,
  CheckCircle2,
  Code,
  Dna,
  FileText,
  FlaskConical,
  Globe,
  Hash,
  Info,
  Landmark,
  Languages,
  LayoutGrid,
  Leaf,
  ListChecks,
  Loader2,
  MonitorSmartphone,
  NotebookPen,
  PlayCircle,
  ShieldCheck,
  Sigma,
  Sparkles,
  Timer,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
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

/** Same subject→icon mapping as the dashboard (shape carries meaning, colour stays on-brand). */
function subjectIconFor(name: string, nameBn: string): LucideIcon {
  const key = `${name} ${nameBn}`.toLowerCase()
  if (key.includes('math') || key.includes('গণিত')) return Sigma
  if (key.includes('phys') || key.includes('পদার্থ')) return Atom
  if (key.includes('chem') || key.includes('রসায়ন')) return FlaskConical
  if (key.includes('bio') || key.includes('জীব')) return Dna
  if (key.includes('ict') || key.includes('তথ্য') || key.includes('আইসিটি')) return MonitorSmartphone
  if (key.includes('eng') || key.includes('ইংরেজি')) return Languages
  if (key.includes('bang') || key.includes('বাংলা')) return BookOpen
  if (key.includes('geo') || key.includes('ভূগোল')) return Globe
  if (key.includes('hist') || key.includes('ইতিহাস')) return Landmark
  if (key.includes('code') || key.includes('প্রোগ্রাম')) return Code
  if (key.includes('agri') || key.includes('কৃষি')) return Leaf
  if (key.includes('acc') || key.includes('হিসাব')) return Calculator
  return BookOpen
}

function StepRow({ done, label, detail }: { done: boolean; label: string; detail: string }) {
  return (
    <li className="flex items-center gap-2.5">
      <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${done ? 'bg-[#08749D] text-white' : 'border border-[#C9D4DC] bg-white text-[#93A1AC]'}`}>
        {done ? <Check className="h-3.5 w-3.5" /> : '·'}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-[13px] font-semibold ${done ? 'text-[#181C1F]' : 'text-[#6B7A85]'}`}>{label}</span>
        <span className="block truncate text-[12px] text-[#6B7A85]">{detail}</span>
      </span>
    </li>
  )
}

export default function NewExamPage() {
  usePageTitle('নতুন পরীক্ষা | প্রস্তুতি')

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
          বিষয় ও অধ্যায় বেছে পরীক্ষা শুরু করুন। প্রশ্নগুলো এখন ব্যাংক থেকে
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
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-5">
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
                    বহুনির্বাচনী প্রশ্ন, টাইমার ও তাৎক্ষণিক স্কোর।
                  </span>
                  <span className="mt-3 flex flex-wrap gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-semibold tabular-nums text-[#005A7C] ring-1 ring-[#DCE3E8]"><Hash className="h-3 w-3" />৫–২০ প্রশ্ন</span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-semibold tabular-nums text-[#005A7C] ring-1 ring-[#DCE3E8]"><Timer className="h-3 w-3" />~১ মিনিট/প্রশ্ন</span>
                    <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-semibold text-[#005A7C] ring-1 ring-[#DCE3E8]"><Zap className="h-3 w-3" />তাৎক্ষণিক স্কোর</span>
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
                    
                    {examType === 'written' && <CheckCircle2 className="h-4 w-4 text-[#157363]" />}
                  </span>
                  <span className="mt-1 block text-[12px] leading-5 text-[#4F5B62]">
                    খাতায় লিখে ছবি আপলোড করুন; মূল্যায়ন দেখানো হবে।
                  </span>
                  <span className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#005A7C]">
                    <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 ring-1 ring-[#DCE3E8]"><NotebookPen className="h-3 w-3" />খাতায় উত্তর</span>
                    →
                    <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 ring-1 ring-[#DCE3E8]"><Camera className="h-3 w-3" />ছবি আপলোড</span>
                    →
                    <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 ring-1 ring-[#DCE3E8]"><Sparkles className="h-3 w-3" />AI মূল্যায়ন</span>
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
                <div>
                  <span className="mb-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-[#181C1F]">
                    <Hash className="h-3.5 w-3.5 text-[#08749D]" /> প্রশ্ন সংখ্যা
                  </span>
                  <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="প্রশ্ন সংখ্যা">
                    {[5, 10, 15, 20].map((value) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={count === value}
                        onClick={() => setCount(value)}
                        className={`rounded-lg px-2 py-2.5 text-[15px] font-bold tabular-nums transition-colors ${
                          count === value
                            ? 'bg-[#08749D] text-white'
                            : 'border border-[#DCE3E8] bg-white text-[#4F5B62] hover:border-[#A9CADB] hover:text-[#181C1F]'
                        }`}
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                  <span className="mt-1.5 block text-[11px] leading-5 text-[#4F5B62]">
                    প্রায় <span className="font-semibold tabular-nums text-[#181C1F]">{count} মিনিট</span> সময় লাগবে। ব্যাংকে প্রতি বিষয়ে ৬টি প্রশ্ন আছে; এর বেশি চাইলে যতগুলো আছে ততগুলোই আসবে।
                  </span>
                </div>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {(examType === 'mcq'
                ? [
                    { icon: Timer, title: 'সময়', text: `প্রতি প্রশ্নে প্রায় ১ মিনিট · মোট ~${count} মিনিট` },
                    { icon: LayoutGrid, title: 'প্রশ্ন প্যালেট', text: 'যেকোনো প্রশ্নে যান; রিভিউয়ের জন্য চিহ্নিত করুন' },
                    { icon: ShieldCheck, title: 'নিশ্চিতকরণ', text: 'জমা দেওয়ার আগে যাচাই দেখানো হবে' },
                  ]
                : [
                    { icon: NotebookPen, title: 'খাতায় লিখুন', text: 'প্রশ্ন দেখে খাতায় উত্তর লিখুন' },
                    { icon: Camera, title: 'ছবি তুলুন', text: 'প্রিভিউ ঘুরিয়ে ঠিক করে জমা দিন' },
                    { icon: Sparkles, title: 'মূল্যায়ন', text: 'নম্বর ও মতামত এখানে দেখানো হবে' },
                  ]
              ).map((item) => (
                <div key={item.title} className="rounded-xl border border-[#DCE3E8] bg-[#F7F9FD] p-3.5">
                  <item.icon className="h-5 w-5 text-[#08749D]" />
                  <p className="mt-2 text-[13px] font-bold text-[#181C1F]">{item.title}</p>
                  <p className="mt-0.5 text-[12px] leading-5 text-[#4F5B62]">{item.text}</p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleStart}
              disabled={!subjectName || !chapterName}
              className="primary-button h-12 w-full px-6 lg:hidden"
            >
              <PlayCircle className="h-5 w-5" />
              {examType === 'mcq' ? 'MCQ পরীক্ষা শুরু করুন' : 'লিখিত পরীক্ষা শুরু করুন'}
            </button>
          </div>

          <aside aria-label="পরীক্ষার সারসংক্ষেপ" className="rounded-xl border border-[#DCE3E8] bg-[#F7F9FD] p-4 lg:sticky lg:top-24">
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#6B7A85]">সারসংক্ষেপ</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white text-[#08749D] ring-1 ring-[#DCE3E8]">
                {selectedSubject ? (() => { const Icon = subjectIconFor(selectedSubject.name, selectedSubject.nameBn); return <Icon className="h-5 w-5" /> })() : <BookOpen className="h-5 w-5" />}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[15px] font-bold text-[#181C1F]">{subjectBn || 'বিষয় নির্বাচন করুন'}</p>
                <p className="truncate text-[12px] text-[#4F5B62]">{chapterBn || 'অধ্যায় নির্বাচন করুন'}</p>
              </div>
            </div>
            <ol className="mt-4 space-y-2.5 border-t border-[#DCE3E8] pt-4">
              <StepRow done label="পরীক্ষার ধরন" detail={examType === 'mcq' ? 'MCQ · বহুনির্বাচনী' : 'লিখিত · ছবি আপলোড'} />
              <StepRow done={Boolean(subjectName)} label="বিষয়" detail={subjectBn || 'এখনো নির্বাচন হয়নি'} />
              <StepRow done={Boolean(chapterName)} label="অধ্যায়" detail={chapterBn || 'এখনো নির্বাচন হয়নি'} />
              <StepRow done={Boolean(topicName)} label="টপিক (ঐচ্ছিক)" detail={topicName || 'সব টপিক'} />
            </ol>
            <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-[#DCE3E8] pt-4 text-center">
              <div className="rounded-lg bg-white px-2 py-2.5 ring-1 ring-[#DCE3E8]">
                <dt className="text-[11px] font-semibold text-[#6B7A85]">প্রশ্ন</dt>
                <dd className="mt-0.5 text-[16px] font-bold tabular-nums text-[#181C1F]">{examType === 'mcq' ? `${count}টি` : 'অধ্যায়ভিত্তিক'}</dd>
              </div>
              <div className="rounded-lg bg-white px-2 py-2.5 ring-1 ring-[#DCE3E8]">
                <dt className="text-[11px] font-semibold text-[#6B7A85]">সময়</dt>
                <dd className="mt-0.5 text-[16px] font-bold tabular-nums text-[#181C1F]">{examType === 'mcq' ? `~${count} মিনিট` : 'ছবি জমা'}</dd>
              </div>
            </dl>
            <p className={`mt-3 flex items-center gap-1.5 text-[12px] font-semibold ${subjectName && chapterName ? 'text-[#157363]' : 'text-[#6B7A85]'}`}>
              {subjectName && chapterName ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <Info className="h-4 w-4 shrink-0" />}
              {subjectName && chapterName ? 'শুরু করার জন্য প্রস্তুত' : !subjectName ? 'প্রথমে বিষয় নির্বাচন করুন' : 'এবার অধ্যায় নির্বাচন করুন'}
            </p>
            <button
              type="button"
              onClick={handleStart}
              disabled={!subjectName || !chapterName}
              className="primary-button mt-3 hidden h-12 w-full px-6 lg:inline-flex"
            >
              <PlayCircle className="h-5 w-5" />
              {examType === 'mcq' ? 'MCQ পরীক্ষা শুরু করুন' : 'লিখিত পরীক্ষা শুরু করুন'}
            </button>
          </aside>
          </div>
        </section>
      )}
    </div>
  )
}
