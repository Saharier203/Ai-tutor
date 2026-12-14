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

type AuthStatus = 'loading' | 'authenticated' | 'anonymous'

interface AuthContextValue {
  status: AuthStatus
  user: StudentProfile | null
  token: string | null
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

  const logout = useCallback(() => {
    clearSession()
    setToken(null)
    setUser(null)
    setStatus('anonymous')
  }, [])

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
      login,
      register,
      logout,
      refreshProfile,
      updateProfile,
    }),
    [status, user, token, login, register, logout, refreshProfile, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
