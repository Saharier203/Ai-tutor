import { useState, useEffect, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  GraduationCap,
  Info,
  Loader2,
  Target,
} from 'lucide-react'
import BrandMark from '../../../components/BrandMark'
import FormAlert from '../../../components/FormAlert'
import { usePageTitle } from '../../../hooks/usePageTitle'
import {
  getClassOption,
  getCurriculumVersion,
  getDailyStudyLabel,
  getExamYearOptions,
  getGoalOptions,
  getRecommendedExamName,
  getTargetGpaLabel,
} from '../../../mocks/onboardingOptions'
import { saveOnboarding, getOnboarding } from '../../../services/mockOnboardingService'
import { getStoredSession } from '../../../services/mockAuthService'
import type {
  OnboardingDraft,
  OnboardingErrors,
  StudentOnboardingProfile,
} from '../../../types/onboarding'
import { toBanglaNumber } from '../../../utils/number'
import ClassStep from './ClassStep'
import ExamStep from './ExamStep'
import GoalStep from './GoalStep'
import OnboardingStepper from './OnboardingStepper'
import ReviewStep from './ReviewStep'

const stepMeta = [
  {
    title: 'আপনার ক্লাস',
    description: 'কোন শ্রেণিতে পড়েন আর কোন শিক্ষাক্রম অনুসরণ করছেন, সেটি বেছে নিন।',
  },
  {
    title: 'শেখার লক্ষ্য',
    description: 'প্রতিদিন কতটুকু সময় দিতে চান আর কী কী লক্ষ্য পূরণ করতে চান।',
  },
  {
    title: 'লক্ষ্য পরীক্ষা',
    description: 'কোন পরীক্ষাকে সামনে রেখে প্রস্তুতি নিচ্ছেন, সেই তথ্য দিন।',
  },
  {
    title: 'সব ঠিক আছে?',
    description: 'নিচের তথ্যগুলো একবার দেখে নিন। দরকার হলে সম্পাদনা করে ঠিক করে নিন।',
  },
] as const

function createInitialDraft(profile: StudentOnboardingProfile | null): OnboardingDraft {
  const classId = profile?.classId ?? ''
  const fallbackYear = getExamYearOptions()[0] ?? new Date().getFullYear() + 1

  return {
    classId,
    curriculumVersionId: profile?.curriculumVersionId ?? '',
    goalIds: profile?.goalIds ?? [],
    dailyMinutes: profile?.dailyMinutes ?? 60,
    examName: profile?.examName ?? (classId ? getRecommendedExamName(classId) : ''),
    examYear: profile?.examYear ?? fallbackYear,
    examDate: profile?.examDate ?? '',
    targetGpa: profile?.targetGpa ?? '5.00',
  }
}

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#DCE3E8] bg-[#F7F9FD] p-4">
      <p className="text-[12px] font-medium text-[#4F5B62]">{label}</p>
      <p className="mt-1 text-[15px] font-semibold leading-6 text-[#181C1F]">{value}</p>
    </div>
  )
}

export default function OnboardingPage() {
  usePageTitle('প্রস্তুতি সাজান | প্রস্তুতি')

  const [session] = useState(() => getStoredSession())
  const [draft, setDraft] = useState<OnboardingDraft>(() => createInitialDraft(null))
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<OnboardingErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)
  const [completed, setCompleted] = useState<StudentOnboardingProfile | null>(null)

  const navigate = useNavigate()

  const email = session?.user?.email?.trim().toLowerCase() ?? ''
  const studentName = session?.user.name ?? 'শিক্ষার্থী'
  const classOption = getClassOption(draft.classId)

  const onboardingCompleted = !!getOnboarding(email)

  useEffect(() => {
    if (onboardingCompleted && step === 0) {
      navigate('/', { replace: true })
    }
  }, [onboardingCompleted, step, navigate])

  function handleClassChange(classId: string) {
    setDraft((current) => ({
      ...current,
      classId,
      curriculumVersionId: '',
      examName: getRecommendedExamName(classId),
    }))
    setErrors((current) => ({ ...current, classId: undefined, curriculumVersionId: undefined }))
  }

  function handleVersionChange(curriculumVersionId: string) {
    setDraft((current) => ({ ...current, curriculumVersionId }))
    setErrors((current) => ({ ...current, curriculumVersionId: undefined }))
  }

  function handleToggleGoal(goalId: string) {
    setDraft((current) => ({
      ...current,
      goalIds: current.goalIds.includes(goalId)
        ? current.goalIds.filter((id) => id !== goalId)
        : [...current.goalIds, goalId],
    }))
    setErrors((current) => ({ ...current, goalIds: undefined }))
  }

  function validateStep(stepIndex: number): OnboardingErrors {
    const nextErrors: OnboardingErrors = {}

    if (stepIndex === 0) {
      if (!draft.classId) nextErrors.classId = 'একটি শ্রেণি বেছে নিন।'
      if (!draft.curriculumVersionId) {
        nextErrors.curriculumVersionId = 'শিক্ষাক্রম বা সংস্করণ বেছে নিন।'
      }
    }

    if (stepIndex === 1) {
      if (draft.goalIds.length === 0) nextErrors.goalIds = 'কমপক্ষে একটি লক্ষ্য বেছে নিন।'
      if (!draft.dailyMinutes) nextErrors.dailyMinutes = 'দৈনিক পড়ার সময় বেছে নিন।'
    }

    if (stepIndex === 2 && draft.examDate) {
      const date = new Date(`${draft.examDate}T00:00:00`)
      if (Number.isNaN(date.getTime())) {
        nextErrors.examDate = 'সঠিক তারিখ দিন।'
      } else if (date <= new Date()) {
        nextErrors.examDate = 'আসন্ন একটি তারিখ দিন।'
      }
    }

    return nextErrors
  }

  async function saveProfile() {
    setSaving(true)
    setSubmitError('')

    try {
      const profile = await saveOnboarding({
        ...draft,
        fullName: studentName,
        email: email,
        completedAt: new Date().toISOString(),
      }, email)
      setCompleted(profile)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setSubmitError('প্রস্তুতি সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।')
    } finally {
      setSaving(false)
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors = validateStep(step)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    if (step < stepMeta.length - 1) {
      setStep((current) => current + 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    await saveProfile()
  }

  function handleBack() {
    setStep((current) => Math.max(0, current - 1))
    setSubmitError('')
  }

  function handleEdit(stepIndex: number) {
    setCompleted(null)
    setStep(stepIndex)
    setSubmitError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const initial = (studentName.trim().charAt(0) || 'শ').toUpperCase()

  return (
    <div className="hero-gradient min-h-screen">
      <header className="border-b border-[#DCE3E8] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1152px] items-center justify-between px-5 py-4 lg:px-6">
          <Link to="/" aria-label="প্রস্তুতি হোম">
            <BrandMark size="sm" />
          </Link>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-[11px] text-[#4F5B62]">লগ ইন করেছেন</p>
              <p className="text-[13px] font-semibold text-[#181C1F]">{studentName}</p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFEEDF] text-[13px] font-semibold text-[#663E00]">
              {initial}
            </span>
          </div>
        </div>
      </header>

      {completed ? (
        <main className="mx-auto max-w-[760px] px-5 py-10 sm:py-14">
          <div className="rounded-2xl border border-[#DCE3E8] bg-white p-6 sm:p-8">
            <div className="text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EFFAF6]">
                <CheckCircle2 className="h-8 w-8 text-[#157363]" />
              </span>
              <h1 className="mt-4 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
                আপনার প্রস্তুতি সাজানো হয়েছে!
              </h1>
              <p className="mx-auto mt-2 max-w-[480px] text-[14px] leading-6 text-[#4F5B62]">
                ধন্যবাদ, {completed.fullName}. আপনার ক্লাস, লক্ষ্য আর পরীক্ষার তথ্য
                ডেমো হিসেবে সংরক্ষণ করা হয়েছে।
              </p>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <SummaryTile
                label="শ্রেণি ও শিক্ষাক্রম"
                value={`${getClassOption(completed.classId)?.label ?? '—'} · ${
                  getCurriculumVersion(completed.classId, completed.curriculumVersionId)?.label ??
                  '—'
                }`}
              />
              <SummaryTile
                label="লক্ষ্য পরীক্ষা"
                value={`${completed.examName} ${toBanglaNumber(completed.examYear)}`}
              />
              <SummaryTile
                label="দৈনিক পড়ার সময়"
                value={getDailyStudyLabel(completed.dailyMinutes)}
              />
              <SummaryTile
                label="লক্ষ্য জিপিএ"
                value={getTargetGpaLabel(completed.targetGpa)}
              />
              <div className="sm:col-span-2">
                <p className="text-[12px] font-medium text-[#4F5B62]">শেখার লক্ষ্য</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {getGoalOptions(completed.goalIds).map((goal) => (
                    <span
                      key={goal.id}
                      className="rounded-lg border border-[#DCE3E8] bg-white px-2.5 py-1 text-[12px] font-medium text-[#4F5B62]"
                    >
                      {goal.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-start gap-2 rounded-xl border border-[#DCE3E8] bg-[#F7F9FD] p-4 text-[13px] leading-5 text-[#4F5B62]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#08749D]" />
              <span>
                ড্যাশবোর্ড, দৈনিক শিডিউল আর অনুশীলন পরবর্তী ব্যাচে যুক্ত হবে। এই ডেমো
                তথ্য শুধু এই ব্রাউজারে সংরক্ষিত আছে।
              </span>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link to="/" className="primary-button h-12 px-6">
                হোমে ফিরে যান
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => handleEdit(0)}
                className="secondary-button h-12 px-6"
              >
                প্রস্তুতি সম্পাদনা করুন
              </button>
            </div>
          </div>
        </main>
      ) : (
        <main className="mx-auto max-w-[760px] px-5 py-8 sm:py-12">
          <OnboardingStepper current={step} />

          <div className="mt-6 rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">
                  ধাপ {toBanglaNumber(step + 1)} / {toBanglaNumber(stepMeta.length)}
                </p>
                <h1 className="mt-2 text-[24px] font-bold leading-8 text-[#181C1F] sm:text-[28px] sm:leading-9">
                  {stepMeta[step].title}
                </h1>
                <p className="mt-2 text-[14px] leading-6 text-[#4F5B62]">
                  {stepMeta[step].description}
                </p>
              </div>

            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-6">
              {submitError && (
                <div className="mb-4">
                  <FormAlert message={submitError} />
                </div>
              )}

              {step === 0 && (
                <ClassStep
                  classId={draft.classId}
                  curriculumVersionId={draft.curriculumVersionId}
                  errors={errors}
                  onClassChange={handleClassChange}
                  onVersionChange={handleVersionChange}
                />
              )}

              {step === 1 && (
                <GoalStep
                  goalIds={draft.goalIds}
                  dailyMinutes={draft.dailyMinutes}
                  errors={errors}
                  onToggleGoal={handleToggleGoal}
                  onDailyMinutesChange={(dailyMinutes) => {
                    setDraft((current) => ({ ...current, dailyMinutes }))
                    setErrors((current) => ({ ...current, dailyMinutes: undefined }))
                  }}
                />
              )}

              {step === 2 && (
                <ExamStep
                  examName={draft.examName || 'লক্ষ্য পরীক্ষা'}
                  examYear={draft.examYear}
                  examDate={draft.examDate}
                  targetGpa={draft.targetGpa}
                  classLabel={classOption?.label}
                  errors={errors}
                  onExamYearChange={(examYear) =>
                    setDraft((current) => ({ ...current, examYear }))
                  }
                  onExamDateChange={(examDate) => {
                    setDraft((current) => ({ ...current, examDate }))
                    setErrors((current) => ({ ...current, examDate: undefined }))
                  }}
                  onTargetGpaChange={(targetGpa) =>
                    setDraft((current) => ({ ...current, targetGpa }))
                  }
                />
              )}

              {step === 3 && (
                  <ReviewStep
                    draft={draft}
                    studentName={studentName}
                    studentEmail=""
                    onEdit={handleEdit}
                  />
              )}

              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#DCE3E8] pt-5 sm:flex-row sm:items-center sm:justify-between">
                {step === 0 ? (
                  <Link to="/" className="secondary-button h-12 px-5">
                    হোমে ফিরুন
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={handleBack}
                    disabled={saving}
                    className="secondary-button h-12 px-5"
                  >
                    পেছনে
                  </button>
                )}

                <button type="submit" disabled={saving} className="primary-button h-12 px-6">
                  {step === stepMeta.length - 1 ? (
                    saving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        সংরক্ষণ হচ্ছে...
                      </>
                    ) : (
                      <>
                        প্রস্তুতি সংরক্ষণ করুন
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )
                  ) : (
                    <>
                      পরবর্তী ধাপ
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[12px] text-[#4F5B62]">
            <span className="flex items-center gap-1.5">
              <GraduationCap className="h-3.5 w-3.5 text-[#08749D]" />
              ক্লাস ৬–১২ · SSC / HSC
            </span>
            <span className="flex items-center gap-1.5">
              <Target className="h-3.5 w-3.5 text-[#08749D]" />
              নিজের গতিতে প্রস্তুতি
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#08749D]" />
              ছোট ছোট ধাপে
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-[#08749D]" />
              পরীক্ষার তারিখ অনুযায়ী
            </span>
          </div>

          <p className="mt-3 text-center text-[12px] leading-5 text-[#4F5B62]">
            আপনার তথ্য শুধু ডেমো হিসেবে এই ব্রাউজারে রাখা হচ্ছে।{' '}
            <Link to="/" className="font-semibold text-[#08749D] hover:text-[#026AA1]">
              হোমে ফিরে যান
            </Link>
          </p>
        </main>
      )}
    </div>
  )
}
