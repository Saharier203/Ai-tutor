import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Info, Loader2 } from 'lucide-react'
import AuthLayout from '../../layouts/AuthLayout'
import FormAlert from '../../components/FormAlert'
import FormField from '../../components/FormField'
import { useAuth } from '../../app/AuthProvider'
import { usePageTitle } from '../../hooks/usePageTitle'
import { getAuthErrorMessage } from './authMessages'
import { isValidEmail } from '../../utils/validation'

type RegisterErrors = {
  name?: string
  email?: string
  password?: string
  confirmPassword?: string
}

export default function RegisterPage() {
  usePageTitle('অ্যাকাউন্ট খুলুন | প্রস্তুতি')

  const navigate = useNavigate()
  const { register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<RegisterErrors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function clearError(field: keyof RegisterErrors) {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: RegisterErrors = {}
    if (name.trim().length < 2) nextErrors.name = 'আপনার নাম লিখুন।'
    if (!isValidEmail(email)) nextErrors.email = 'সঠিক ইমেইল ঠিকানা দিন।'
    if (password.length < 8) nextErrors.password = 'পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।'
    if (confirmPassword !== password) nextErrors.confirmPassword = 'দুটি পাসওয়ার্ড মিলছে না।'

    setErrors(nextErrors)
    setFormError('')

    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const profile = await register({ name: name.trim(), email: email.trim(), password })
      navigate(profile.onboarding.completed ? '/dashboard' : '/onboarding', { replace: true })
    } catch (error) {
      setFormError(getAuthErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="ফ্রি শুরু করুন"
      title="নিজের গতিতে প্রস্তুতি শুরু হোক"
      description="একটি অ্যাকাউন্ট খুলুন। এরপর ক্লাস, লক্ষ্য আর পরীক্ষার তথ্য দিয়ে আপনার প্রস্তুতি সাজিয়ে নিন।"
      footer={
        <>
          আগে থেকেই অ্যাকাউন্ট আছে?{' '}
          <Link to="/login" className="font-semibold text-[#08749D] hover:text-[#026AA1]">
            লগ ইন করুন
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && <FormAlert message={formError} />}

        <FormField
          label="পূর্ণ নাম"
          value={name}
          onChange={(value) => {
            setName(value)
            clearError('name')
          }}
          placeholder="আপনার নাম"
          autoComplete="name"
          error={errors.name}
          required
        />

        <FormField
          label="ইমেইল"
          type="email"
          value={email}
          onChange={(value) => {
            setEmail(value)
            clearError('email')
          }}
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email}
          required
        />

        <FormField
          label="পাসওয়ার্ড"
          type="password"
          value={password}
          onChange={(value) => {
            setPassword(value)
            clearError('password')
          }}
          placeholder="কমপক্ষে ৮ অক্ষর"
          autoComplete="new-password"
          hint="কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড দিন।"
          error={errors.password}
          required
        />

        <FormField
          label="পাসওয়ার্ড আবার লিখুন"
          type="password"
          value={confirmPassword}
          onChange={(value) => {
            setConfirmPassword(value)
            clearError('confirmPassword')
          }}
          placeholder="একই পাসওয়ার্ড আবার লিখুন"
          autoComplete="new-password"
          error={errors.confirmPassword}
          required
        />

        <button type="submit" disabled={submitting} className="primary-button h-12 w-full">
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              অ্যাকাউন্ট তৈরি হচ্ছে...
            </>
          ) : (
            <>
              অ্যাকাউন্ট খুলুন
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>

        <div className="flex items-start gap-2 rounded-lg border border-[#DCE3E8] bg-[#F7F9FD] px-3 py-2.5 text-[12px] leading-5 text-[#4F5B62]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#08749D]" />
          <span>
            আপনার অ্যাকাউন্ট সুরক্ষিতভাবে তৈরি হবে। পাসওয়ার্ড কোথাও সংরক্ষণ করা হয় না।
          </span>
        </div>
      </form>
    </AuthLayout>
  )
}
