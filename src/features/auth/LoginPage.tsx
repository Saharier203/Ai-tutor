import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Info, Loader2, LogOut } from 'lucide-react'
import AuthLayout from '../../layouts/AuthLayout'
import FormAlert from '../../components/FormAlert'
import FormField from '../../components/FormField'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getAuthErrorMessage } from './authMessages'
import { loginStudent, logoutStudent } from '../../services/mockAuthService'
import { getOnboarding } from '../../services/mockOnboardingService'
import type { AuthSession } from '../../types/auth'
import { isValidEmail } from '../../utils/validation'

type LoginErrors = {
  email?: string
  password?: string
}

export default function LoginPage() {
  usePageTitle('লগ ইন | প্রস্তুতি')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<LoginErrors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [session, setSession] = useState<AuthSession | null>(null)
  const navigate = useNavigate()

  function handleEmailChange(value: string) {
    setEmail(value)
    if (errors.email) setErrors((current) => ({ ...current, email: undefined }))
  }

  function handlePasswordChange(value: string) {
    setPassword(value)
    if (errors.password) setErrors((current) => ({ ...current, password: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: LoginErrors = {}
    if (!isValidEmail(email)) nextErrors.email = 'সঠিক ইমেইল ঠিকানা দিন।'
    if (password.length < 8) nextErrors.password = 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।'

    setErrors(nextErrors)
    setFormError('')

    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const nextSession = await loginStudent({ email, password })
      setSession(nextSession)
      const onboardingEmail = email.trim().toLowerCase()
      const onboardingCompleted = !!getOnboarding(onboardingEmail)
      if (onboardingCompleted) {
        navigate('/', { replace: true })
      } else {
        navigate('/onboarding', { replace: true })
      }
    } catch (error) {
      setFormError(getAuthErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await logoutStudent()
      setSession(null)
      setPassword('')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="আবার স্বাগতম"
      title="আপনার প্রস্তুতিতে ফিরে আসুন"
      description="ইমেইল আর পাসওয়ার্ড দিয়ে ঢুকে পড়ুন। পড়া, অনুশীলন আর অগ্রগতি—সব অপেক্ষা করছে।"
      footer={
        <>
          নতুন অ্যাকাউন্ট দরকার?{' '}
          <Link to="/register" className="font-semibold text-[#08749D] hover:text-[#026AA1]">
            ফ্রি শুরু করুন
          </Link>
        </>
      }
    >
      {session ? (
        <div className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EFFAF6]">
            <CheckCircle2 className="h-7 w-7 text-[#157363]" />
          </span>
          <h2 className="mt-4 text-[22px] font-bold text-[#181C1F]">লগ ইন সফল</h2>
          <p className="mt-2 text-[14px] leading-6 text-[#4F5B62]">
            স্বাগতম, {session.user.name}! এই ডেমোতে আপনার অ্যাকাউন্ট এই ব্রাউজারেই সংরক্ষিত আছে।
          </p>

          <div className="mt-5 rounded-xl border border-[#DCE3E8] bg-[#F7F9FD] p-4 text-left">
            <p className="flex items-start gap-2 text-[13px] leading-5 text-[#4F5B62]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#08749D]" />
              ড্যাশবোর্ড, দৈনিক শিডিউল আর পরীক্ষা পরবর্তী ব্যাচে যুক্ত হবে। এখন আপনার
              প্রস্তুতির তথ্য সাজিয়ে রাখতে পারেন।
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <Link to="/onboarding" className="primary-button h-12 w-full">
              আমার প্রস্তুতি সাজাই
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="secondary-button h-12 w-full"
            >
              {loggingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              {loggingOut ? 'লগ আউট হচ্ছে...' : 'লগ আউট'}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {formError && <FormAlert message={formError} />}

          <FormField
            label="ইমেইল"
            type="email"
            value={email}
            onChange={handleEmailChange}
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email}
            required
          />

          <FormField
            label="পাসওয়ার্ড"
            type="password"
            value={password}
            onChange={handlePasswordChange}
            placeholder="আপনার পাসওয়ার্ড"
            autoComplete="current-password"
            error={errors.password}
            required
          />

          <button
            type="submit"
            disabled={submitting}
            className="primary-button h-12 w-full"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                লগ ইন হচ্ছে...
              </>
            ) : (
              <>
                লগ ইন করুন
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <div className="flex items-start gap-2 rounded-lg border border-[#DCE3E8] bg-[#F7F9FD] px-3 py-2.5 text-[12px] leading-5 text-[#4F5B62]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#08749D]" />
            <span>
              ডেমো মোড: যেকোনো বৈধ ইমেইল ও কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড দিয়ে লগ ইন করুন।
              পাসওয়ার্ড কোথাও সংরক্ষণ করা হয় না।
            </span>
          </div>
        </form>
      )}
    </AuthLayout>
  )
}
