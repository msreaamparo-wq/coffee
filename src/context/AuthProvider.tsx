import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  clearStoredSession,
  initializeAuthSession,
  refreshStoredSession,
  signInWithEmail,
  signOutFromSupabase,
  signUpWithEmail,
  type AuthSession,
  type AuthUser,
} from '../lib/supabase'

interface AuthContextValue {
  session: AuthSession | null
  user: AuthUser | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (
    email: string,
    password: string,
    fullName: string,
  ) => Promise<{ needsConfirmation: boolean }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    initializeAuthSession()
      .then((initialSession) => {
        if (active) setSession(initialSession)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== 'kemen-coffee-auth') return
      if (!event.newValue) {
        setSession(null)
        return
      }

      try {
        setSession(JSON.parse(event.newValue) as AuthSession)
      } catch {
        setSession(null)
      }
    }

    window.addEventListener('storage', handleStorage)

    return () => {
      active = false
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  useEffect(() => {
    if (!session) return

    const secondsUntilRefresh = Math.max(
      5,
      session.expires_at - Math.floor(Date.now() / 1000) - 60,
    )
    const timeout = window.setTimeout(() => {
      refreshStoredSession(session)
        .then(setSession)
        .catch(() => {
          clearStoredSession()
          setSession(null)
        })
    }, secondsUntilRefresh * 1000)

    return () => window.clearTimeout(timeout)
  }, [session])

  const signIn = useCallback(async (email: string, password: string) => {
    const nextSession = await signInWithEmail(email, password)
    setSession(nextSession)
  }, [])

  const signUp = useCallback(
    async (email: string, password: string, fullName: string) => {
      const result = await signUpWithEmail(email, password, fullName)
      if (result.session) setSession(result.session)
      return { needsConfirmation: result.needsConfirmation }
    },
    [],
  )

  const signOut = useCallback(async () => {
    try {
      await signOutFromSupabase(session)
    } catch {
      clearStoredSession()
    } finally {
      setSession(null)
    }
  }, [session])

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      loading,
      signIn,
      signUp,
      signOut,
    }),
    [session, loading, signIn, signUp, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.')
  }
  return context
}
