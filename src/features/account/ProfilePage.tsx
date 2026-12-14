import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Clock, Loader2, Pencil, UserRound } from 'lucide-react'
import FormAlert from '../../components/FormAlert'
import FormField from '../../components/FormField'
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

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-[#EEF1F4] py-3 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-[13px] text-[#4F5B62]">{label}</dt>
      <dd className="text-[13px] font-semibold text-[#181C1F]">{value}</dd>
    </div>
  )
}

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

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <section className="rounded-2xl border border-[#DCE3E8] bg-white p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <UserRound className="h-5 w-5 text-[#08749D]" />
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
          <h2 className="text-[18px] font-bold text-[#181C1F]">অ্যাকাউন্ট ও অনবোর্ডিং</h2>
          <dl className="mt-3">
            <DetailRow label="ইমেইল" value={user.email} />
            <DetailRow label="ভূমিকা" value={user.role === 'student' ? 'শিক্ষার্থী' : user.role} />
            <DetailRow
              label="শ্রেণি"
              value={
                classLabel ||
                (labelsLoading
                  ? 'লোড হচ্ছে...'
                  : user.onboarding.classId
                    ? 'পাওয়া যায়নি'
                    : 'নির্ধারণ করা হয়নি')
              }
            />
            <DetailRow
              label="শিক্ষাক্রম"
              value={
                versionLabel ||
                (labelsLoading
                  ? 'লোড হচ্ছে...'
                  : user.onboarding.curriculumVersionId
                    ? 'পাওয়া যায়নি'
                    : 'নির্ধারণ করা হয়নি')
              }
            />
            <DetailRow
              label="দৈনিক পড়ার সময়"
              value={
                user.onboarding.dailyMinutes
                  ? getDailyStudyLabel(user.onboarding.dailyMinutes)
                  : 'নির্ধারিত হয়নি'
              }
            />
            <DetailRow
              label="লক্ষ্য জিপিএ"
              value={
                user.onboarding.targetGpa
                  ? getTargetGpaLabel(user.onboarding.targetGpa)
                  : 'নির্ধারিত হয়নি'
              }
            />
            <DetailRow
              label="লক্ষ্য পরীক্ষা"
              value={
                user.onboarding.examName
                  ? `${user.onboarding.examName} ${user.onboarding.examYear ?? ''}`
                  : 'নির্ধারিত হয়নি'
              }
            />
            <DetailRow
              label="পরীক্ষার তারিখ"
              value={
                user.onboarding.examDate
                  ? formatBanglaDate(user.onboarding.examDate)
                  : 'তারিখ দেওয়া হয়নি'
              }
            />
            <DetailRow label="অনবোর্ডিং" value={user.onboarding.completed ? 'সম্পন্ন' : 'অসম্পূর্ণ'} />
          </dl>

          {goals.length > 0 && (
            <div className="mt-4">
              <p className="text-[12px] font-medium text-[#4F5B62]">শেখার লক্ষ্য</p>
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
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-[#08749D]" />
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
