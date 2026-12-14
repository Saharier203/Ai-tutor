import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { LoginCredentials, RegisterStudentInput } from '../types/auth'
import type { StudentProfile, UpdateProfileInput } from '../types/profile'
import { loginStudentApi, registerStudentApi } from '../services/authService'
import { clearSession, readSession, saveSession } from '../services/authSession'
import { getMe, updateMe } from '../services/userService'
import { readJson, removeStoredValue, writeJson } from '../utils/storage'

const skippedKey = (userId: string) => `prostuti:onboarding-skipped:${userId}`

/** Frontend-only "skip onboarding for now" flag, scoped per account. */
export function readOnboardingSkipped(userId: string | null | undefined): boolean {
  if (!userId) return false
  return readJson<boolean>(skippedKey(userId)) === true
}

export function writeOnboardingSkipped(userId: string): void {
  writeJson(skippedKey(userId), true)
}

function clearOnboardingSkipped(userId: string): void {
  removeStoredValue(skippedKey(userId))
}

type AuthStatus = 'loading' | 'authenticated' | 'anonymous'

interface AuthContextValue {
  status: AuthStatus
  user: StudentProfile | null
  token: string | null
  onboardingSkipped: boolean
  skipOnboarding: () => void
  login: (credentials: LoginCredentials) => Promise<StudentProfile>
  register: (input: RegisterStudentInput) => Promise<StudentProfile>
  logout: () => void
  refreshProfile: () => Promise<StudentProfile | null>
  updateProfile: (input: UpdateProfileInput) => Promise<StudentProfile>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [user, setUser] = useState<StudentProfile | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [onboardingSkipped, setOnboardingSkipped] = useState(false)

  const logout = useCallback(() => {
    clearSession()
    setToken(null)
    setUser(null)
    setOnboardingSkipped(false)
    setStatus('anonymous')
  }, [])

  const userId = user?.id
  const onboardingCompleted = user?.onboarding.completed
  useEffect(() => {
    if (userId && !onboardingCompleted) {
      setOnboardingSkipped(readOnboardingSkipped(userId))
    } else {
      if (userId) clearOnboardingSkipped(userId)
      setOnboardingSkipped(false)
    }
  }, [userId, onboardingCompleted])

  const skipOnboarding = useCallback(() => {
    if (!user) return
    writeOnboardingSkipped(user.id)
    setOnboardingSkipped(true)
  }, [user])

  useEffect(() => {
    const stored = readSession()
    if (!stored) {
      setStatus('anonymous')
      return
    }

    setToken(stored.accessToken)
    let cancelled = false

    getMe(stored.accessToken)
      .then((profile) => {
        if (cancelled) return
        setUser(profile)
        setStatus('authenticated')
      })
      .catch(() => {
        if (cancelled) return
        logout()
      })

    const handleUnauthorized = () => logout()
    window.addEventListener('prostuti:unauthorized', handleUnauthorized)

    return () => {
      cancelled = true
      window.removeEventListener('prostuti:unauthorized', handleUnauthorized)
    }
  }, [logout])

  const login = useCallback(async (credentials: LoginCredentials): Promise<StudentProfile> => {
    const session = await loginStudentApi(credentials)
    const stored = saveSession(session)
    try {
      const profile = await getMe(stored.accessToken)
      setToken(stored.accessToken)
      setUser(profile)
      setStatus('authenticated')
      return profile
    } catch (error) {
      clearSession()
      setToken(null)
      setUser(null)
      setStatus('anonymous')
      throw error
    }
  }, [])

  const register = useCallback(
    async (input: RegisterStudentInput): Promise<StudentProfile> => {
      await registerStudentApi(input)
      return login({ email: input.email, password: input.password })
    },
    [login],
  )

  const refreshProfile = useCallback(async (): Promise<StudentProfile | null> => {
    if (!token) return null
    try {
      const profile = await getMe(token)
      setUser(profile)
      setStatus('authenticated')
      return profile
    } catch (error) {
      logout()
      throw error
    }
  }, [token, logout])

  const updateProfile = useCallback(
    async (input: UpdateProfileInput): Promise<StudentProfile> => {
      if (!token) throw new Error('Authentication required')
      const profile = await updateMe(token, input)
      setUser(profile)
      return profile
    },
    [token],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      token,
      onboardingSkipped,
      skipOnboarding,
      login,
      register,
      logout,
      refreshProfile,
      updateProfile,
    }),
    [
      status,
      user,
      token,
      onboardingSkipped,
      skipOnboarding,
      login,
      register,
      logout,
      refreshProfile,
      updateProfile,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
