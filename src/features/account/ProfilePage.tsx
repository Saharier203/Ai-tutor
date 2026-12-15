import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Mail,
  Pencil,
  Target,
  Timer,
  UserRound,
} from 'lucide-react'
import FormAlert from '../../components/FormAlert'
import FormField from '../../components/FormField'
import { StatCard } from '../../components/studentViz'
import { useAuth } from '../../app/AuthProvider'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getAuthErrorMessage } from '../auth/authMessages'
import {
  dailyStudyOptions,
  getDailyStudyLabel,
  getGoalOptions,
  getTargetGpaLabel,
} from '../../mocks/onboardingOptions'
import { listClasses, listCurriculumVersions } from '../../services/curriculumService'
import { formatBanglaDate } from '../../utils/date'

export default function ProfilePage() {
  usePageTitle('প্রোফাইল | প্রস্তুতি')

  const { user, updateProfile } = useAuth()
  const [name, setName] = useState(user?.name ?? '')
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [success, setSuccess] = useState('')
  const [classLabel, setClassLabel] = useState('')
  const [versionLabel, setVersionLabel] = useState('')
  const [labelsLoading, setLabelsLoading] = useState(false)
  const [dailyMinutes, setDailyMinutes] = useState(user?.onboarding.dailyMinutes ?? 60)
  const [dailySaving, setDailySaving] = useState(false)
  const [dailyError, setDailyError] = useState('')
  const [dailySuccess, setDailySuccess] = useState('')

  useEffect(() => {
    setName(user?.name ?? '')
  }, [user?.name])

  useEffect(() => {
    if (user?.onboarding.dailyMinutes) setDailyMinutes(user.onboarding.dailyMinutes)
  }, [user?.onboarding.dailyMinutes])

  useEffect(() => {
    const classId = user?.onboarding.classId
    const versionId = user?.onboarding.curriculumVersionId
    if (!classId || !versionId) {
      setClassLabel('')
      setVersionLabel('')
      setLabelsLoading(false)
      return
    }

    let cancelled = false
    setLabelsLoading(true)
    Promise.all([listClasses(), listCurriculumVersions(classId)])
      .then(([classPage, versionPage]) => {
        if (cancelled) return
        const classRecord = classPage.items.find((item) => item.id === classId)
        const versionRecord = versionPage.items.find((item) => item.id === versionId)
        setClassLabel(classRecord ? classRecord.nameBn || classRecord.name : '')
        setVersionLabel(versionRecord ? versionRecord.nameBn || versionRecord.name : '')
      })
      .catch(() => {
        if (cancelled) return
        setClassLabel('')
        setVersionLabel('')
      })
      .finally(() => {
        if (!cancelled) setLabelsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [user?.onboarding.classId, user?.onboarding.curriculumVersionId])

  if (!user) return null

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = name.trim()
    if (trimmed.length < 2) {
      setFormError('আপনার নাম কমপক্ষে ২ অক্ষরের হতে হবে।')
      return
    }

    setSaving(true)
    setFormError('')
    setSuccess('')
    try {
      await updateProfile({ name: trimmed })
      setSuccess('প্রোফাইল সংরক্ষণ করা হয়েছে।')
    } catch (error) {
      setFormError(getAuthErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  async function handleDailySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setDailySaving(true)
    setDailyError('')
    setDailySuccess('')
    try {
      await updateProfile({ onboarding: { dailyMinutes } })
      setDailySuccess('দৈনিক পড়ার লক্ষ্য সংরক্ষণ করা হয়েছে।')
    } catch (error) {
      setDailyError(getAuthErrorMessage(error))
    } finally {
      setDailySaving(false)
    }
  }

  const goals = getGoalOptions(user.onboarding.goalIds)
  const initial = user.name.trim().charAt(0).toUpperCase() || 'শ'
  const classValue =
    classLabel ||
    (labelsLoading ? 'লোড হচ্ছে...' : user.onboarding.classId ? 'পাওয়া যায়নি' : 'নির্ধারণ করা হয়নি')
  const versionValue =
    versionLabel ||
    (labelsLoading
      ? 'লোড হচ্ছে...'
      : user.onboarding.curriculumVersionId
        ? 'পাওয়া যায়নি'
        : 'নির্ধারণ করা হয়নি')
  const dailyValue = user.onboarding.dailyMinutes
    ? getDailyStudyLabel(user.onboarding.dailyMinutes)
    : 'নির্ধারিত হয়নি'
  const gpaValue = user.onboarding.targetGpa
    ? getTargetGpaLabel(user.onboarding.targetGpa)
    : 'নির্ধারিত হয়নি'
  const examValue = user.onboarding.examName
    ? `${user.onboarding.examName} ${user.onboarding.examYear ?? ''}`.trim()
    : 'নির্ধারিত হয়নি'
  const examDateValue = user.onboarding.examDate
    ? formatBanglaDate(user.onboarding.examDate)
    : 'তারিখ দেওয়া হয়নি'
  const joinedValue = user.createdAt ? formatBanglaDate(user.createdAt.slice(0, 10)) : '—'

  return (
    <div className="space-y-5">
      <div>
        <p className="eyebrow">প্রোফাইল</p>
        <h1 className="mt-2 text-[26px] font-bold leading-9 text-[#181C1F] sm:text-[30px]">
          আপনার তথ্য
        </h1>
        <p className="mt-2 max-w-[720px] text-[14px] leading-6 text-[#4F5B62]">
          নাম হালনাগাদ করুন। শ্রেণি ও শিক্ষাক্রম পরিবর্তন করতে সহায়তা থেকে যোগাযোগ করুন।
        </p>
      </div>

      <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <span
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#005A7C] text-[20px] font-bold text-white"
            aria-hidden="true"
          >
            {initial}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-[20px] font-bold leading-7 text-[#181C1F]">{user.name}</h2>
            <p className="mt-1 flex items-center gap-1.5 text-[13px] text-[#4F5B62]">
              <Mail className="h-3.5 w-3.5 shrink-0 text-[#08749D]" />
              <span className="truncate">{user.email}</span>
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-[#EFF7FC] px-2 py-0.5 text-[11px] font-bold text-[#005A7C] ring-1 ring-[#DCE3E8]">
                {user.role === 'student' ? 'শিক্ষার্থী' : user.role}
              </span>
              <span
                className={`flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold ring-1 ring-[#DCE3E8] ${
                  user.onboarding.completed
                    ? 'bg-[#EFFAF6] text-[#157363]'
                    : 'bg-[#FDF6E3] text-[#B7791F]'
                }`}
              >
                {user.onboarding.completed ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : (
                  <Timer className="h-3 w-3" />
                )}
                অনবোর্ডিং {user.onboarding.completed ? 'সম্পন্ন' : 'অসম্পূর্ণ'}
              </span>
              <span className="flex items-center gap-1 text-[11px] text-[#6B7A85]">
                <CalendarDays className="h-3 w-3 text-[#08749D]" />
                যোগদান: {joinedValue}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
              <UserRound className="h-4.5 w-4.5" />
            </span>
            <h2 className="text-[18px] font-bold text-[#181C1F]">নাম সম্পাদনা</h2>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            {formError && <FormAlert message={formError} />}
            {success && (
              <p className="flex items-center gap-2 rounded-lg border border-[#CDE8E1] bg-[#EFFAF6] px-3 py-2 text-[12px] font-medium text-[#157363]">
                <CheckCircle2 className="h-4 w-4" />
                {success}
              </p>
            )}

            <FormField
              label="পূর্ণ নাম"
              value={name}
              onChange={setName}
              autoComplete="name"
              required
            />

            <button type="submit" disabled={saving} className="primary-button h-11 px-4">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Pencil className="h-4 w-4" />}
              {saving ? 'সংরক্ষণ হচ্ছে...' : 'নাম সংরক্ষণ করুন'}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
              <GraduationCap className="h-4.5 w-4.5" />
            </span>
            <h2 className="text-[18px] font-bold text-[#181C1F]">অ্যাকাউন্ট ও অনবোর্ডিং</h2>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <StatCard icon={Mail} label="ইমেইল" value={user.email} />
            <StatCard
              icon={UserRound}
              label="ভূমিকা"
              value={user.role === 'student' ? 'শিক্ষার্থী' : user.role}
            />
            <StatCard icon={GraduationCap} label="শ্রেণি" value={classValue} />
            <StatCard icon={BookOpen} label="শিক্ষাক্রম" value={versionValue} />
            <StatCard icon={Timer} label="দৈনিক পড়ার সময়" value={dailyValue} />
            <StatCard icon={Award} label="লক্ষ্য জিপিএ" value={gpaValue} />
            <StatCard icon={Target} label="লক্ষ্য পরীক্ষা" value={examValue} />
            <StatCard icon={CalendarDays} label="পরীক্ষার তারিখ" value={examDateValue} />
            <StatCard icon={CalendarDays} label="যোগদানের তারিখ" value={joinedValue} />
            <StatCard
              icon={CheckCircle2}
              label="অনবোর্ডিং"
              value={user.onboarding.completed ? 'সম্পন্ন' : 'অসম্পূর্ণ'}
            />
          </div>

          {goals.length > 0 && (
            <div className="mt-5">
              <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#4F5B62]">
                <Target className="h-3.5 w-3.5 text-[#08749D]" />
                শেখার লক্ষ্য
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {goals.map((goal) => (
                  <span
                    key={goal.id}
                    className="rounded-lg border border-[#DCE3E8] bg-[#F7F9FD] px-2.5 py-1 text-[12px] font-medium text-[#4F5B62]"
                  >
                    {goal.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/subjects" className="secondary-button h-9 px-3 text-[12px]">
              আমার বিষয়সমূহ
            </Link>
            <Link to="/learning" className="secondary-button h-9 px-3 text-[12px]">
              শিক্ষা উপকরণ
            </Link>
            {!user.onboarding.completed && (
              <Link to="/onboarding" className="secondary-button h-9 px-3 text-[12px]">
                প্রস্তুতি সাজান
              </Link>
            )}
          </div>

          <p className="mt-5 rounded-lg border border-[#DCE3E8] bg-[#F7F9FD] px-3 py-2.5 text-[12px] leading-5 text-[#4F5B62]">
            শ্রেণি বা শিক্ষাক্রম পরিবর্তন প্রয়োজন হলে সহায়তা থেকে যোগাযোগ করুন। পরিবর্তনের
            সময় আপনার অনবোর্ডিং তথ্য আবার যাচাই করতে হবে।
          </p>
        </section>
      </div>

      <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF7FC] text-[#08749D] ring-1 ring-[#DCE3E8]">
            <Timer className="h-4.5 w-4.5" />
          </span>
          <h2 className="text-[18px] font-bold text-[#181C1F]">দৈনিক পড়ার লক্ষ্য</h2>
        </div>
        <form onSubmit={handleDailySubmit} className="mt-4 space-y-4">
          {dailyError && <FormAlert message={dailyError} />}
          {dailySuccess && (
            <p className="flex items-center gap-2 rounded-lg border border-[#CDE8E1] bg-[#EFFAF6] px-3 py-2 text-[12px] font-medium text-[#157363]">
              <CheckCircle2 className="h-4 w-4" />
              {dailySuccess}
            </p>
          )}
          <label className="block max-w-sm">
            <span className="mb-1.5 block text-[13px] font-semibold text-[#181C1F]">
              প্রতিদিন কত সময় পড়বেন?
            </span>
            <select
              value={dailyMinutes}
              onChange={(event) => setDailyMinutes(Number(event.target.value))}
              className="w-full rounded-lg border border-[#DCE3E8] bg-white px-3 py-2.5 text-[14px] outline-none focus:border-[#08749D]"
            >
              {dailyStudyOptions.map((option) => (
                <option key={option.minutes} value={option.minutes}>
                  {option.label} ({option.minutes} মিনিট)
                </option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={dailySaving} className="primary-button h-11 px-4">
            {dailySaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Pencil className="h-4 w-4" />}
            {dailySaving ? 'সংরক্ষণ হচ্ছে...' : 'লক্ষ্য সংরক্ষণ করুন'}
          </button>
        </form>
      </section>
    </div>
  )
}
