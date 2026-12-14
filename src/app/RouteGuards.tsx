import { Loader2 } from 'lucide-react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import BrandMark from '../components/BrandMark'
import ForbiddenPage from '../features/auth/ForbiddenPage'
import { useAuth } from './AuthProvider'

function AuthLoading() {
  return (
    <div className="hero-gradient flex min-h-screen flex-col items-center justify-center gap-4">
      <BrandMark />
      <p className="flex items-center gap-2 text-[13px] text-[#4F5B62]">
        <Loader2 className="h-4 w-4 animate-spin" />
        আপনার অ্যাকাউন্ট যাচাই করা হচ্ছে...
      </p>
    </div>
  )
}

export function RequireAuth() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <AuthLoading />
  if (status === 'anonymous') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}

export function OnboardingOnly() {
  const { status, user } = useAuth()

  if (status === 'loading' || !user) return <AuthLoading />
  if (user.onboarding.completed) return <Navigate to="/dashboard" replace />
  return <Outlet />
}

export function RequireCompletedOnboarding() {
  const { status, user, onboardingSkipped } = useAuth()

  if (status === 'loading' || !user) return <AuthLoading />
  if (!user.onboarding.completed && !onboardingSkipped)
    return <Navigate to="/onboarding" replace />
  return <Outlet />
}

export function PublicOnly() {
  const { status, user, onboardingSkipped } = useAuth()

  if (status === 'loading') return <AuthLoading />
  if (status === 'authenticated' && user) {
    const dest =
      user.onboarding.completed || onboardingSkipped ? '/dashboard' : '/onboarding'
    return <Navigate to={dest} replace />
  }
  return <Outlet />
}

export function RequireAdmin() {
  const { status, user } = useAuth()

  if (status === 'loading' || !user) return <AuthLoading />
  if (user.role !== 'admin') return <ForbiddenPage />
  return <Outlet />
}
