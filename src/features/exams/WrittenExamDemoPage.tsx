import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  Lightbulb,
  Loader2,
  NotebookPen,
  RotateCw,
  Send,
  Sparkles,
  Target,
  Upload,
  X,
} from 'lucide-react'
import DemoPreviewBanner from '../../components/DemoPreviewBanner'
import { ScoreBar } from '../../components/studentViz'
import { usePageTitle } from '../../hooks/usePageTitle'
import { DEMO_EXAM_CATALOG } from '../../mocks/demoQuestionBank'

interface WrittenQuestion {
  id: string
  text: string
  marks: number
  guidance: string
}

interface DemoEvaluation {
  awarded: number
  detectedAnswer: string
  mistakes: string[]
  explanation: string
  suggestedAnswer: string
  confidence: number
  reviewStatus: 'completed' | 'needs-review'
}

const WRITTEN_QUESTIONS: Record<string, WrittenQuestion[]> = {
  Mathematics: [
    {
      id: 'mw1',
      text: 'বাইনারি সংখ্যা 101101 কে দশমিক সংখ্যায় রূপান্তর করে ধাপগুলো লিখুন।',
      marks: 10,
      guidance: 'প্রতিটি বিটের স্থানীয় মান (2 এর ঘাত) দেখিয়ে যোগ করুন।',
    },
    {
      id: 'mw2',
      text: 'সমীকরণ 5x = 20 সমাধান করুন এবং উত্তর যাচাই করুন।',
      marks: 10,
      guidance: 'উভয় পাশে 5 দিয়ে ভাগ করে x বের করুন, তারপর বাম পাশে বসিয়ে যাচাই করুন।',
    },
  ],
  Physics: [
    {
      id: 'pw1',
      text: 'বেগ ও ত্বরণের সংজ্ঞা লিখুন এবং এদের SI একক বর্ণনা করুন।',
      marks: 10,
      guidance: 'সরণ ও সময়ের সম্পর্ক থেকে বেগ, আর বেগের পরিবর্তনের হার থেকে ত্বরণ বুঝান।',
    },
    {
      id: 'pw2',
      text: 'মুক্তভাবে পড়ন্ত বস্তুর ক্ষেত্রে অভিকর্ষজ ত্বরণ g এর ভূমিকা ব্যাখ্যা করুন।',
      marks: 10,
      guidance: 'বায়ুরোধ ছাড়া সব বস্তু একই ত্বরণে পড়ে — এই ধারণাটি ব্যাখ্যা করুন।',
    },
  ],
  Chemistry: [
    {
      id: 'cw1',
      text: 'পদার্থের তিনটি অবস্থা উদাহরণসহ বর্ণনা করুন।',
      marks: 10,
      guidance: 'কঠিন, তরল ও গ্যাসের বৈশিষ্ট্য উদাহরণ দিয়ে তুলনা করুন।',
    },
    {
      id: 'cw2',
      text: 'পরমাণু ও অণুর মধ্যে পার্থক্য লিখুন।',
      marks: 10,
      guidance: 'গঠন, স্থায়িত্ব ও উদাহরণ দিয়ে পার্থক্য দেখান।',
    },
  ],
}

const DEMO_EVALUATIONS: Record<string, DemoEvaluation[]> = {
  Mathematics: [
    {
      awarded: 8,
      detectedAnswer: '101101₂ = 32 + 8 + 4 + 1 = 45₁₀ (ধাপগুলো আংশিক লেখা হয়েছে)',
      mistakes: ['একটি বিটের স্থানীয় মানের ঘাত লেখায় ভুল হয়েছে'],
      explanation: 'রূপান্তরের পদ্ধতি ঠিক আছে; একটি ঘাতের মান ভুল লেখায় মোট যোগফলে ছোট ভুল হয়েছে।',
      suggestedAnswer: '101101₂ = 1×2⁵ + 0×2⁴ + 1×2³ + 1×2² + 0×2¹ + 1×2⁰ = 32+8+4+1 = 45₁₀',
      confidence: 92,
      reviewStatus: 'completed',
    },
    {
      awarded: 10,
      detectedAnswer: 'x = 20 ÷ 5 = 4; যাচাই: 5 × 4 = 20 ✓',
      mistakes: [],
      explanation: 'সমাধান ও যাচাই দুটোই সঠিকভাবে উপস্থাপন করা হয়েছে।',
      suggestedAnswer: '5x = 20 ⇒ x = 4; যাচাই: 5×4 = 20 ✓',
      confidence: 98,
      reviewStatus: 'completed',
    },
  ],
  Physics: [
    {
      awarded: 7,
      detectedAnswer: 'বেগের একক মিটার, ত্বরণের একক মিটার/সেকেন্ড',
      mistakes: ['বেগের একক ভুল লেখা হয়েছে (সঠিক: মিটার/সেকেন্ড)'],
      explanation: 'সংজ্ঞা দুটোই ঠিক আছে; শুধু বেগের এককটি ভুল লেখা হয়েছে।',
      suggestedAnswer: 'বেগের একক: m/s (মিটার/সেকেন্ড); ত্বরণের একক: m/s²',
      confidence: 88,
      reviewStatus: 'completed',
    },
    {
      awarded: 6,
      detectedAnswer: 'g হলো পৃথিবীর আকর্ষণজনিত ত্বরণ, প্রায় 9.8 m/s²',
      mistakes: ['বায়ুরোধের প্রভাবের কথা উল্লেখ করা হয়নি'],
      explanation: 'মূল ধারণা ঠিক আছে; তবে "বায়ুরোধ না থাকলে সব বস্তু একই হারে পড়ে" — এই অংশটি যোগ করলে উত্তর সম্পূর্ণ হতো।',
      suggestedAnswer: 'বায়ুরোধ অগ্রাহ্য করলে সকল বস্তু g ≈ 9.8 m/s² ত্বরণে পড়ে।',
      confidence: 84,
      reviewStatus: 'completed',
    },
  ],
  Chemistry: [
    {
      awarded: 9,
      detectedAnswer: 'কঠিন: বরফ, তরল: পানি, গ্যাস: অক্সিজেন — বৈশিষ্ট্যসহ বর্ণনা করা হয়েছে',
      mistakes: ['গ্যাসের ক্ষেত্রে আয়তনের কথা স্পষ্ট করে লেখা হয়নি'],
      explanation: 'তিনটি অবস্থাই সঠিক উদাহরণসহ বর্ণনা করা হয়েছে; একটি ছোট বিবরণ বাকি আছে।',
      suggestedAnswer: 'কঠিনের নির্দিষ্ট আকার ও আয়তন, তরলের নির্দিষ্ট আয়তন, গ্যাসের কোনোটিই নির্দিষ্ট নয়।',
      confidence: 94,
      reviewStatus: 'completed',
    },
    {
      awarded: 5,
      detectedAnswer: 'পরমাণু সবচেয়ে ছোট কণা, অণু একাধিক পরমাণুর সমষ্টি (সংজ্ঞা অস্পষ্ট)',
      mistakes: ['স্বাধীন অস্তিত্বের বিষয়টি স্পষ্ট করা হয়নি', 'উদাহরণে একটি ভুল আছে'],
      explanation: 'মৌলিক ধারণাটি আংশিক সঠিক, তবে পার্থক্যের মূল পয়েন্টগুলো (স্বাধীন অস্তিত্ব ও গঠন) পরিষ্কার নয়।',
      suggestedAnswer: 'পরমাণু মৌলের ক্ষুদ্রতম কণা; অণু দুই বা ততোধিক পরমাণুর সমন্বয়ে গঠিত ও স্বাধীনভাবে থাকতে পারে।',
      confidence: 61,
      reviewStatus: 'needs-review',
    },
  ],
}

const EVALUATION_STATE_LEGEND = [
  { label: 'সারিবদ্ধ (Queued)', description: 'জমা দেওয়া হয়েছে, মূল্যায়ন শুরু হয়নি।' },
  { label: 'প্রক্রিয়াকরণ চলছে (Processing)', description: 'উত্তরপত্র পরীক্ষা করা হচ্ছে।' },
  { label: 'সম্পন্ন (Completed)', description: 'মূল্যায়ন শেষ; নম্বর ও মতামত পাওয়া যাবে।' },
  { label: 'ব্যর্থ (Failed)', description: 'প্রযুক্তিগত কারণে মূল্যায়ন হয়নি; আবার জমা দিন।' },
  { label: 'পুনরায় জমা প্রয়োজন (Needs resubmission)', description: 'ছবি অস্পষ্ট ইত্যাদি কারণে উত্তর আবার পাঠাতে হবে।' },
  { label: 'শিক্ষকের পর্যালোচনা প্রয়োজন (Needs teacher review)', description: 'নিশ্চয়তা কম থাকায় শিক্ষক দেখবেন।' },
] as const

interface UploadedImage {
  url: string
  name: string
  rotation: number
  scale: number
}

const selectClass =
  'w-full rounded-lg border border-[#DCE3E8] bg-white px-3 py-2.5 text-[14px] text-[#181C1F] outline-none focus:border-[#08749D]'

export default function WrittenExamDemoPage() {
  usePageTitle('লিখিত পরীক্ষা | প্রস্তুতি')

  const [searchParams] = useSearchParams()
  const [subjectName, setSubjectName] = useState(
    () => searchParams.get('subject') ?? DEMO_EXAM_CATALOG[0].name,
  )
  const [chapterName, setChapterName] = useState(
    () => searchParams.get('chapter') ?? '',
  )
  const [imagesByQuestion, setImagesByQuestion] = useState<Record<string, UploadedImage[]>>({})
  const [phase, setPhase] = useState<'answering' | 'processing' | 'completed'>('answering')
  const objectUrlsRef = useRef<Set<string>>(new Set())
  const processingTimeoutRef = useRef<number | null>(null)

  useEffect(() => {
    const urls = objectUrlsRef.current
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url))
      if (processingTimeoutRef.current !== null) {
        window.clearTimeout(processingTimeoutRef.current)
      }
    }
  }, [])

  const subject = DEMO_EXAM_CATALOG.find((item) => item.name === subjectName) ?? DEMO_EXAM_CATALOG[0]
  const questions = WRITTEN_QUESTIONS[subjectName] ?? WRITTEN_QUESTIONS.Mathematics
  const evaluations = DEMO_EVALUATIONS[subjectName] ?? DEMO_EVALUATIONS.Mathematics
  const totalMarks = questions.reduce((sum, question) => sum + question.marks, 0)
  const awardedTotal = evaluations.reduce((sum, evaluation) => sum + evaluation.awarded, 0)
  const uploadedCount = Object.values(imagesByQuestion).reduce(
    (sum, images) => sum + images.length,
    0,
  )
  const flowSteps = [
    {
      label: 'উত্তর লিখুন',
      icon: NotebookPen,
      state: uploadedCount > 0 || phase !== 'answering' ? 'done' : 'active',
    },
    {
      label: 'ছবি দিন',
      icon: Camera,
      state: phase !== 'answering' ? 'done' : uploadedCount > 0 ? 'active' : 'upcoming',
    },
    {
      label: 'মূল্যায়ন',
      icon: Sparkles,
      state: phase === 'completed' ? 'done' : phase === 'processing' ? 'active' : 'upcoming',
    },
  ] as const

  function handleFiles(questionId: string, fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return
    const created = Array.from(fileList)
      .filter((file) => file.type.startsWith('image/'))
      .map((file) => {
        const url = URL.createObjectURL(file)
        objectUrlsRef.current.add(url)
        return { url, name: file.name, rotation: 0, scale: 100 }
      })
    if (created.length === 0) return
    setImagesByQuestion((previous) => ({
      ...previous,
      [questionId]: [...(previous[questionId] ?? []), ...created],
    }))
  }

  function updateImage(questionId: string, index: number, patch: Partial<UploadedImage>) {
    setImagesByQuestion((previous) => ({
      ...previous,
      [questionId]: (previous[questionId] ?? []).map((image, imageIndex) =>
        imageIndex === index ? { ...image, ...patch } : image,
      ),
    }))
  }

  function removeImage(questionId: string, index: number) {
    setImagesByQuestion((previous) => {
      const current = previous[questionId] ?? []
      const target = current[index]
      if (target) {
        URL.revokeObjectURL(target.url)
        objectUrlsRef.current.delete(target.url)
      }
      return {
        ...previous,
        [questionId]: current.filter((_, imageIndex) => imageIndex !== index),
      }
    })
  }

  function handleSubmit() {
    if (uploadedCount === 0 || phase !== 'answering') return
    setPhase('processing')
    processingTimeoutRef.current = window.setTimeout(() => setPhase('completed'), 1800)
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">লিখিত পরীক্ষা</p>
        <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
          খাতায় লিখে উত্তরপত্র জমা দিন
        </h1>
        <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4F5B62]">
          প্রশ্ন দেখে খাতায় লিখুন, ছবি তুলুন বা আপলোড করুন, প্রিভিউ ঘুরিয়ে দেখে
          জমা দিন। মূল্যায়ন ও AI মতামত এখানে দেখানো হবে।
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE3E8] bg-white px-3 py-1.5 text-[12px] font-semibold tabular-nums text-[#005A7C]">
            <ClipboardList className="h-3.5 w-3.5" /> প্রশ্ন: {questions.length}টি
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE3E8] bg-white px-3 py-1.5 text-[12px] font-semibold tabular-nums text-[#005A7C]">
            <Target className="h-3.5 w-3.5" /> সর্বোচ্চ নম্বর: {totalMarks}
          </span>
        </div>
      </div>

      <DemoPreviewBanner />

      <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
        <ol className="mb-5 flex items-center gap-2 sm:gap-3" aria-label="পরীক্ষার ধাপ">
          {flowSteps.map((step, stepIndex) => (
            <li key={step.label} className="flex flex-1 items-center gap-2 sm:gap-3" aria-current={step.state === 'active' ? 'step' : undefined}>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-1 ${
                  step.state === 'done'
                    ? 'bg-[#005A7C] text-white ring-[#005A7C]'
                    : step.state === 'active'
                      ? 'bg-[#EFF7FC] text-[#08749D] ring-[#08749D]'
                      : 'bg-white text-[#6B7A85] ring-[#DCE3E8]'
                }`}
              >
                {step.state === 'done' ? <Check className="h-4 w-4" /> : <step.icon className="h-4 w-4" />}
              </span>
              <span
                className={`whitespace-nowrap text-[13px] font-semibold ${
                  step.state === 'upcoming' ? 'text-[#6B7A85]' : 'text-[#181C1F]'
                }`}
              >
                {step.label}
              </span>
              <span className="sr-only tabular-nums">
                {step.state === 'done' ? 'সম্পন্ন' : step.state === 'active' ? 'চলছে' : 'বাকি'}
              </span>
              {stepIndex < flowSteps.length - 1 && (
                <span className={`h-px flex-1 ${step.state === 'done' ? 'bg-[#08749D]' : 'bg-[#DCE3E8]'}`} aria-hidden="true" />
              )}
            </li>
          ))}
        </ol>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-[#181C1F]">বিষয়</span>
            <select
              className={selectClass}
              value={subjectName}
              disabled={phase !== 'answering'}
              onChange={(event) => {
                setSubjectName(event.target.value)
                setChapterName('')
              }}
            >
              {DEMO_EXAM_CATALOG.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.nameBn} ({item.name})
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-[#181C1F]">অধ্যায়</span>
            <select
              className={selectClass}
              value={chapterName}
              disabled={phase !== 'answering'}
              onChange={(event) => setChapterName(event.target.value)}
            >
              <option value="">সব অধ্যায়</option>
              {subject.chapters.map((chapter) => (
                <option key={chapter.name} value={chapter.name}>
                  {chapter.nameBn} ({chapter.name})
                </option>
              ))}
            </select>
          </label>
        </div>
        {chapterName && (
          <p className="mt-2 text-[12px] text-[#4F5B62]">
            নির্বাচিত অধ্যায়: {chapterName} — প্রশ্নগুলো এই অধ্যায়ের ওপর ভিত্তি করে সাজানো।
          </p>
        )}
      </section>

      <section aria-label="মূল্যায়ন অবস্থা" className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
        <h2 className="flex items-center gap-2 text-[16px] font-bold text-[#181C1F]">
          মূল্যায়ন অবস্থা
          <span className="rounded-full bg-[#FBF3DE] px-2.5 py-1 text-[11px] font-bold text-[#B7791F] ring-1 ring-[#E8D9AE]">
            নমুনা অবস্থাসমূহ
          </span>
        </h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {EVALUATION_STATE_LEGEND.map((state) => (
            <div key={state.label} className="rounded-lg border border-[#EEF1F4] bg-[#F7F9FD] px-3 py-2.5">
              <p className="text-[12px] font-bold text-[#181C1F]">{state.label}</p>
              <p className="mt-0.5 text-[12px] leading-5 text-[#4F5B62]">{state.description}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px]">
          {phase === 'answering' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF7FC] px-3 py-1.5 font-semibold text-[#005A7C]">
              <Clock className="h-3.5 w-3.5" /> বর্তমান অবস্থা: উত্তর প্রস্তুত করা হচ্ছে
            </span>
          )}
          {phase === 'processing' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF3DE] px-3 py-1.5 font-semibold text-[#B7791F] ring-1 ring-[#E8D9AE]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> প্রক্রিয়াকরণ চলছে…
            </span>
          )}
          {phase === 'completed' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFFAF6] px-3 py-1.5 font-semibold text-[#157363]">
              <CheckCircle2 className="h-3.5 w-3.5" /> মূল্যায়ন সম্পন্ন
            </span>
          )}
        </div>
      </section>

      <div className="space-y-4">
        {questions.map((question, questionIndex) => {
          const images = imagesByQuestion[question.id] ?? []
          const evaluation = evaluations[questionIndex]
          return (
            <section
              key={question.id}
              className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[16px] font-bold text-[#181C1F]">
                  প্রশ্ন {questionIndex + 1}: {question.text}
                </h2>
                <span className="rounded-full bg-[#EFF7FC] px-2.5 py-1 text-[11px] font-bold tabular-nums text-[#005A7C] ring-1 ring-[#DCE3E8]">
                  {question.marks} নম্বর
                </span>
              </div>
              <p className="mt-1 text-[12px] text-[#4F5B62]">{question.guidance}</p>

              {phase === 'answering' && (
                <>
                  <label className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#A9CADB] bg-[#F7F9FD] px-4 py-6 text-center transition-colors hover:border-[#08749D]">
                    <span className="flex items-center gap-2 text-[13px] font-semibold text-[#08749D]">
                      {typeof window !== 'undefined' && 'ontouchstart' in window ? (
                        <Camera className="h-5 w-5" />
                      ) : (
                        <Upload className="h-5 w-5" />
                      )}
                      খাতার ছবি তুলুন বা আপলোড করুন
                    </span>
                    <span className="text-[11px] text-[#4F5B62]">
                      JPG/PNG · প্রতিটি উত্তরে একাধিক ছবি দেওয়া যাবে
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      capture="environment"
                      className="sr-only"
                      aria-label={`প্রশ্ন ${questionIndex + 1}-এর উত্তরপত্রের ছবি`}
                      onChange={(event) => handleFiles(question.id, event.target.files)}
                    />
                  </label>

                  {images.length > 0 && (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {images.map((image, imageIndex) => (
                        <figure
                          key={image.url}
                          className="overflow-hidden rounded-xl border border-[#DCE3E8]"
                        >
                          <div className="flex h-44 items-center justify-center overflow-hidden bg-[#EEF1F4]">
                            <img
                              src={image.url}
                              alt={`প্রশ্ন ${questionIndex + 1}-এর উত্তরপত্রের প্রিভিউ`}
                              className="max-h-full max-w-full object-contain transition-transform"
                              style={{
                                transform: `rotate(${image.rotation}deg) scale(${image.scale / 100})`,
                              }}
                            />
                          </div>
                          <figcaption className="space-y-2 px-3 py-2.5">
                            <p className="truncate text-[11px] text-[#4F5B62]">{image.name}</p>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  updateImage(question.id, imageIndex, {
                                    rotation: (image.rotation + 90) % 360,
                                  })
                                }
                                className="secondary-button h-8 px-2.5 text-[11px]"
                              >
                                <RotateCw className="h-3.5 w-3.5" />
                                ঘোরান
                              </button>
                              <label className="flex items-center gap-1.5 text-[11px] text-[#4F5B62]">
                                ক্রপ/জুম
                                <input
                                  type="range"
                                  min={50}
                                  max={200}
                                  value={image.scale}
                                  aria-label="ক্রপ/জুম প্রিভিউ"
                                  onChange={(event) =>
                                    updateImage(question.id, imageIndex, {
                                      scale: Number(event.target.value),
                                    })
                                  }
                                  className="w-20 accent-[#08749D]"
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() => removeImage(question.id, imageIndex)}
                                className="flex h-8 items-center gap-1 rounded-lg border border-[#F0C7D0] px-2.5 text-[11px] font-semibold text-[#B83B58] transition-colors hover:bg-[#FFF7F8]"
                              >
                                <X className="h-3.5 w-3.5" />
                                সরান
                              </button>
                            </div>
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  )}
                </>
              )}

              {phase === 'completed' && evaluation && (
                <div className="mt-4 space-y-3 border-t border-[#EEF1F4] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex flex-wrap items-baseline gap-1.5 text-[13px] font-semibold text-[#4F5B62]">
                      পাওয়া নম্বর:
                      <span className="text-[24px] font-bold leading-8 tabular-nums text-[#181C1F]">{evaluation.awarded}</span>
                      <span className="text-[18px] font-semibold tabular-nums text-[#6B7A85]">/{question.marks}</span>
                    </p>
                    {evaluation.reviewStatus === 'needs-review' ? (
                      <span className="rounded-full bg-[#FBF3DE] px-2.5 py-1 text-[11px] font-bold text-[#B7791F] ring-1 ring-[#E8D9AE]">
                        শিক্ষকের পর্যালোচনা প্রয়োজন
                      </span>
                    ) : (
                      <span className="rounded-md bg-[#EFFAF6] px-2 py-0.5 text-[11px] font-bold text-[#157363]">
                        মূল্যায়ন সম্পন্ন
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="flex items-baseline justify-between text-[12px] text-[#4F5B62]">
                      <span className="font-semibold">AI আত্মবিশ্বাস</span>
                      <span className="text-[18px] font-bold tabular-nums text-[#181C1F]">{evaluation.confidence}%</span>
                    </div>
                    <div className="mt-1.5">
                      <ScoreBar percent={evaluation.confidence} />
                    </div>
                  </div>
                  <div className="rounded-lg border border-[#EEF1F4] bg-[#F7F9FD] px-3 py-2.5">
                    <p className="text-[12px] font-bold text-[#181C1F]">শনাক্ত করা উত্তর</p>
                    <p className="mt-0.5 text-[13px] leading-6 text-[#4F5B62]">
                      {evaluation.detectedAnswer}
                    </p>
                  </div>
                  {evaluation.mistakes.length > 0 ? (
                    <ul className="space-y-1">
                      {evaluation.mistakes.map((mistake) => (
                        <li key={mistake} className="flex items-start gap-1.5 text-[13px] leading-6 text-[#181C1F]">
                          <AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-[#B7791F]" />
                          {mistake}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="flex items-center gap-1.5 text-[13px] text-[#157363]">
                      <CheckCircle2 className="h-4 w-4" /> কোনো ভুল পাওয়া যায়নি
                    </p>
                  )}
                  <p className="flex items-start gap-1.5 text-[13px] leading-6 text-[#4F5B62]">
                    <Lightbulb className="mt-1 h-4 w-4 shrink-0 text-[#08749D]" />
                    <span>
                      <span className="font-semibold text-[#181C1F]">মতামত:</span>{' '}
                      {evaluation.explanation}
                    </span>
                  </p>
                  <div className="rounded-lg border border-[#BFE3D2] bg-[#EFFAF6] px-3 py-2.5">
                    <p className="text-[12px] font-bold text-[#14532D]">সাজেস্টেড উত্তর</p>
                    <p className="mt-0.5 text-[13px] leading-6 text-[#14532D]">
                      {evaluation.suggestedAnswer}
                    </p>
                  </div>
                </div>
              )}
            </section>
          )
        })}
      </div>

      {phase === 'answering' && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={uploadedCount === 0}
            className="primary-button h-12 w-full px-6 disabled:opacity-40 sm:w-auto"
          >
            <Send className="h-4 w-4" />
            উত্তরপত্র জমা দিন ({uploadedCount}টি ছবি)
          </button>
          {uploadedCount === 0 && (
            <p className="text-[12px] text-[#4F5B62]">
              জমা দেওয়ার আগে অন্তত একটি উত্তরের ছবি যোগ করুন।
            </p>
          )}
        </div>
      )}

      {phase === 'completed' && (
        <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
          <p className="flex flex-wrap items-baseline gap-1.5 text-[13px] font-semibold text-[#4F5B62]">
            মোট:
            <span className="text-[26px] font-bold leading-9 tabular-nums text-[#181C1F]">{awardedTotal}</span>
            <span className="text-[18px] font-semibold tabular-nums text-[#6B7A85]">/{totalMarks} নম্বর</span>
          </p>
          <p className="mt-1 text-[12px] leading-5 text-[#4F5B62]">
            এই নম্বর ও মতামত কোথাও সংরক্ষিত হয়নি।
          </p>
        </section>
      )}
    </div>
  )
}
