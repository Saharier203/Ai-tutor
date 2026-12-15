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
      user.role === 'admin' || user.role === 'staff'
        ? '/admin'
        : user.onboarding.completed || onboardingSkipped
          ? '/dashboard'
          : '/onboarding'
    return <Navigate to={dest} replace />
  }
  return <Outlet />
}

/** Stage B temporary demo access + real admin/staff access.
 *  Demo entry is granted ONLY when VITE_ENABLE_ADMIN_DEMO_LOGIN=true AND the
 *  session flag set by the login-page demo button is present. No JWT/account. */
export function AdminAccess() {
  const { status, user } = useAuth()
  if (user && (user.role === 'admin' || user.role === 'staff')) return <Outlet />
  const demoEnabled = (import.meta.env.VITE_ENABLE_ADMIN_DEMO_LOGIN as string | undefined) === 'true'
  let demoSession = false
  try { demoSession = sessionStorage.getItem('prostuti:admin-demo') === '1' } catch { demoSession = false }
  if (demoEnabled && demoSession) return <Outlet />
  if (status === 'loading') return <AuthLoading />
  if (status === 'authenticated' && user) return <ForbiddenPage />
  return <Navigate to="/login" replace state={{ from: '/admin' }} />
}

export function RequireAdmin() {
  const { status, user } = useAuth()

  if (status === 'loading' || !user) return <AuthLoading />
  if (user.role !== 'admin') return <ForbiddenPage />
  return <Outlet />
}
