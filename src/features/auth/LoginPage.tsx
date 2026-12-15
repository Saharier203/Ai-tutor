import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Info, Loader2, ShieldCheck } from 'lucide-react'
import { enterAdminDemo, isAdminDemoEnabled } from '../../services/adminDemoService'
import AuthLayout from '../../layouts/AuthLayout'
import FormAlert from '../../components/FormAlert'
import FormField from '../../components/FormField'
import { readOnboardingSkipped, useAuth } from '../../app/AuthProvider'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getAuthErrorMessage } from './authMessages'
import { isValidEmail } from '../../utils/validation'

type LoginErrors = {
  email?: string
  password?: string
}

export default function LoginPage() {
  usePageTitle('লগ ইন | প্রস্তুতি')

  const { login, user } = useAuth()
  const [adminNotice, setAdminNotice] = useState('')

  function handleAdminButton() {
    if (isAdminDemoEnabled()) {
      enterAdminDemo()
      navigate('/admin', { replace: true })
      return
    }
    if (user && (user.role === 'admin' || user.role === 'staff')) {
      navigate('/admin', { replace: true })
      return
    }
    setAdminNotice('Use your admin email & password in the form above — admins are redirected to the Admin Panel automatically after login.')
    document.querySelector<HTMLInputElement>('input[type="email"]')?.focus()
  }
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<LoginErrors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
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
      const profile = await login({ email: email.trim(), password })
      const dest =
        profile.role === 'admin' || profile.role === 'staff'
          ? '/admin'
          : profile.onboarding.completed || readOnboardingSkipped(profile.id)
            ? '/dashboard'
            : '/onboarding'
      navigate(dest, { replace: true })
    } catch (error) {
      setFormError(getAuthErrorMessage(error))
    } finally {
      setSubmitting(false)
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

        <div className="border-t border-dashed border-slate-300 pt-4">
          <button
            type="button"
            onClick={handleAdminButton}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0B2B3A] text-white shadow-sm transition hover:bg-[#123A4E]"
          >
            <ShieldCheck className="h-4 w-4" />
            {isAdminDemoEnabled() ? 'Admin Login (Temporary Demo)' : 'Admin Login'}
          </button>
          <p className="mt-2 text-center text-[11px] leading-4 text-slate-500">
            {isAdminDemoEnabled()
              ? 'Temporary frontend-only demo access — no email/password needed to view the admin panel. Real admin actions still require a real admin login.'
              : 'Admins: log in with your admin email & password above — you will be redirected to the Admin Panel automatically.'}
          </p>
          {adminNotice && (
            <p role="status" className="mt-2 rounded-lg bg-sky-50 px-3 py-2 text-center text-[12px] leading-5 text-sky-900">
              {adminNotice}
            </p>
          )}
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-[#DCE3E8] bg-[#F7F9FD] px-3 py-2.5 text-[12px] leading-5 text-[#4F5B62]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#08749D]" />
          <span>
            আপনার লগ ইন সেশন শুধু এই ব্রাউজারে সংরক্ষিত থাকে। পাসওয়ার্ড কোথাও সংরক্ষণ করা
            হয় না।
          </span>
        </div>
      </form>
    </AuthLayout>
  )
}
