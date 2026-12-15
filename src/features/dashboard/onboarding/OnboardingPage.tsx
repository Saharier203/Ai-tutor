import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  GraduationCap,
  Info,
  Loader2,
  SkipForward,
  Target,
  Timer,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import BrandMark from '../../../components/BrandMark'
import FormAlert from '../../../components/FormAlert'
import { useAuth } from '../../../app/AuthProvider'
import { usePageTitle } from '../../../hooks/usePageTitle'
import {
  getDailyStudyLabel,
  getExamYearOptions,
  getGoalOptions,
  getTargetGpaLabel,
} from '../../../mocks/onboardingOptions'
import { listClasses, listCurriculumVersions } from '../../../services/curriculumService'
import type { OnboardingDraft, OnboardingErrors } from '../../../types/onboarding'
import type {
  ClassRecord,
  CurriculumVersionRecord,
  StudentProfile,
} from '../../../types/profile'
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

function createInitialDraft(profile: StudentProfile | null): OnboardingDraft {
  const onboarding = profile?.onboarding
  const fallbackYear = getExamYearOptions()[0] ?? new Date().getFullYear() + 1

  return {
    classId: onboarding?.classId ?? '',
    curriculumVersionId: onboarding?.curriculumVersionId ?? '',
    goalIds: onboarding?.goalIds ?? [],
    dailyMinutes: onboarding?.dailyMinutes ?? 60,
    examName: onboarding?.examName ?? 'লক্ষ্য পরীক্ষা',
    examYear: onboarding?.examYear ?? fallbackYear,
    examDate: onboarding?.examDate ?? '',
    targetGpa: onboarding?.targetGpa ?? '5.00',
  }
}

function recommendedExamName(classRecord: ClassRecord | undefined): string {
  if (!classRecord) return 'লক্ষ্য পরীক্ষা'
  if (classRecord.order >= 11) return 'HSC পরীক্ষা'
  if (classRecord.order >= 9) return 'SSC পরীক্ষা'
  return 'বার্ষিক পরীক্ষা'
}

function SummaryTile({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[#DCE3E8] bg-[#F7F9FD] p-4">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
          <Icon className="h-4 w-4" />
        </span>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B7A85]">{label}</p>
      </div>
      <p className="mt-2 text-[15px] font-semibold leading-6 text-[#181C1F]">{value}</p>
    </div>
  )
}

export default function OnboardingPage() {
  usePageTitle('প্রস্তুতি সাজান | প্রস্তুতি')

  const { user, updateProfile, skipOnboarding } = useAuth()
  const navigate = useNavigate()
  const [draft, setDraft] = useState<OnboardingDraft>(() => createInitialDraft(user))
  const [step, setStep] = useState(0)
  const [errors, setErrors] = useState<OnboardingErrors>({})
  const [submitError, setSubmitError] = useState('')
  const [saving, setSaving] = useState(false)
  const [completed, setCompleted] = useState<StudentProfile | null>(null)
  const [classes, setClasses] = useState<ClassRecord[]>([])
  const [versions, setVersions] = useState<CurriculumVersionRecord[]>([])
  const [classesLoading, setClassesLoading] = useState(true)
  const [versionsLoading, setVersionsLoading] = useState(false)
  const [classesFailed, setClassesFailed] = useState(false)
  const [versionsFailed, setVersionsFailed] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const studentName = user?.name ?? 'শিক্ষার্থী'
  const email = user?.email ?? ''
  const classOption = classes.find((item) => item.id === draft.classId)
  const versionOption = versions.find((item) => item.id === draft.curriculumVersionId)

  useEffect(() => {
    let cancelled = false
    setClassesLoading(true)
    setClassesFailed(false)

    listClasses()
      .then((page) => {
        if (cancelled) return
        setClasses(page.items)
      })
      .catch(() => {
        if (cancelled) return
        setClassesFailed(true)
      })
      .finally(() => {
        if (cancelled) return
        setClassesLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  useEffect(() => {
    if (!draft.classId) {
      setVersions([])
      setVersionsLoading(false)
      setVersionsFailed(false)
      return
    }

    let cancelled = false
    setVersionsLoading(true)
    setVersionsFailed(false)

    listCurriculumVersions(draft.classId)
      .then((page) => {
        if (cancelled) return
        setVersions(page.items)
      })
      .catch(() => {
        if (cancelled) return
        setVersions([])
        setVersionsFailed(true)
      })
      .finally(() => {
        if (cancelled) return
        setVersionsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [draft.classId, reloadKey])

  useEffect(() => {
    if (!draft.classId || (draft.examName && draft.examName !== 'লক্ষ্য পরীক্ষা')) return
    const record = classes.find((item) => item.id === draft.classId)
    if (!record) return
    setDraft((current) => ({ ...current, examName: recommendedExamName(record) }))
  }, [classes, draft.classId, draft.examName])

  function handleClassChange(classId: string) {
    const record = classes.find((item) => item.id === classId)
    setDraft((current) => ({
      ...current,
      classId,
      curriculumVersionId: '',
      examName: recommendedExamName(record),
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
      const profile = await updateProfile({
        onboarding: {
          classId: draft.classId,
          curriculumVersionId: draft.curriculumVersionId,
          goalIds: draft.goalIds,
          dailyMinutes: draft.dailyMinutes,
          examName: draft.examName,
          examYear: draft.examYear,
          examDate: draft.examDate || null,
          targetGpa: draft.targetGpa,
        },
      })
      if (!profile.onboarding.completed) {
        setSubmitError('কিছু তথ্য এখনো বাকি আছে। সব ধাপ পূরণ করে আবার সংরক্ষণ করুন।')
        return
      }
      setCompleted(profile)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setSubmitError('প্রস্তুতি সংরক্ষণ করা যায়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।')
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

  function handleSkip() {
    skipOnboarding()
    navigate('/dashboard', { replace: true })
  }

  function handleEdit(stepIndex: number) {
    setCompleted(null)
    setStep(stepIndex)
    setSubmitError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (!user) return null

  const initial = (studentName.trim().charAt(0) || 'শ').toUpperCase()
  const completedClass = classes.find((item) => item.id === completed?.onboarding.classId)
  const completedVersion = versions.find(
    (item) => item.id === completed?.onboarding.curriculumVersionId,
  )

  return (
    <div className="min-h-screen bg-[#F7F9FD]">
      <header className="border-b border-[#DCE3E8] bg-white">
        <div className="mx-auto flex max-w-[1152px] items-center justify-between px-5 py-4 lg:px-6">
          <Link to="/" aria-label="প্রস্তুতি হোম">
            <BrandMark size="sm" />
          </Link>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-[11px] text-[#4F5B62]">লগ ইন করেছেন</p>
              <p className="text-[13px] font-semibold text-[#181C1F]">{studentName}</p>
            </div>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#005A7C] text-[13px] font-bold text-white">
              {initial}
            </span>
          </div>
        </div>
      </header>

      {completed ? (
        <main className="mx-auto max-w-[760px] px-5 py-10 sm:py-14">
          <div className="rounded-2xl border border-[#DCE3E8] bg-white p-6 sm:p-8">
            <div className="text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EFFAF6] ring-1 ring-[#DCE3E8]">
                <CheckCircle2 className="h-8 w-8 text-[#157363]" />
              </span>
              <h1 className="mt-4 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
                আপনার প্রস্তুতি সাজানো হয়েছে!
              </h1>
              <p className="mx-auto mt-2 max-w-[480px] text-[14px] leading-6 text-[#4F5B62]">
                ধন্যবাদ, {completed.name}. আপনার ক্লাস, লক্ষ্য আর পরীক্ষার তথ্য
                অ্যাকাউন্টে সংরক্ষণ করা হয়েছে।
              </p>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <SummaryTile
                icon={BookOpen}
                label="শ্রেণি ও শিক্ষাক্রম"
                value={`${completedClass ? completedClass.nameBn || completedClass.name : '—'} · ${
                  completedVersion ? completedVersion.nameBn || completedVersion.name : '—'
                }`}
              />
              <SummaryTile
                icon={Target}
                label="লক্ষ্য পরীক্ষা"
                value={`${completed.onboarding.examName ?? '—'} ${
                  completed.onboarding.examYear ? toBanglaNumber(completed.onboarding.examYear) : ''
                }`}
              />
              <SummaryTile
                icon={Timer}
                label="দৈনিক পড়ার সময়"
                value={
                  completed.onboarding.dailyMinutes
                    ? getDailyStudyLabel(completed.onboarding.dailyMinutes)
                    : 'নির্ধারিত হয়নি'
                }
              />
              <SummaryTile
                icon={Award}
                label="লক্ষ্য জিপিএ"
                value={
                  completed.onboarding.targetGpa
                    ? getTargetGpaLabel(completed.onboarding.targetGpa)
                    : 'নির্ধারিত হয়নি'
                }
              />
              <div className="sm:col-span-2">
                <p className="text-[12px] font-medium text-[#4F5B62]">শেখার লক্ষ্য</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {getGoalOptions(completed.onboarding.goalIds).map((goal) => (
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
                এই তথ্য আপনার প্রস্তুতি অ্যাকাউন্টে সংরক্ষিত হয়েছে। এখন ড্যাশবোর্ডে গিয়ে
                আপনার বিষয় ও প্রস্তুতি দেখতে পারেন।
              </span>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link to="/dashboard" className="primary-button h-12 px-6">
                ড্যাশবোর্ডে যান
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
                  classes={classes}
                  versions={versions}
                  classesLoading={classesLoading}
                  versionsLoading={versionsLoading}
                  classesFailed={classesFailed}
                  versionsFailed={versionsFailed}
                  onRetry={() => setReloadKey((key) => key + 1)}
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
                  classLabel={classOption ? classOption.nameBn || classOption.name : undefined}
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
                  studentEmail={email}
                  classLabel={
                    classOption ? classOption.nameBn || classOption.name : undefined
                  }
                  versionLabel={
                    versionOption ? versionOption.nameBn || versionOption.name : undefined
                  }
                  onEdit={handleEdit}
                />
              )}

              <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#DCE3E8] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-3">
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
                  <button
                    type="button"
                    onClick={handleSkip}
                    disabled={saving}
                    className="secondary-button h-12 px-5"
                  >
                    <SkipForward className="h-4 w-4" />
                    এখনই এড়িয়ে যান
                  </button>
                </div>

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
            আপনার তথ্য নিরাপদে আপনার প্রস্তুতি অ্যাকাউন্টে সংরক্ষিত হয়।{' '}
            <Link to="/" className="font-semibold text-[#08749D] hover:text-[#026AA1]">
              হোমে ফিরে যান
            </Link>
          </p>
        </main>
      )}
    </div>
  )
}
