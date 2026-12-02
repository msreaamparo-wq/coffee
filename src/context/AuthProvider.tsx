import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  refreshSession,
  request,
  restoreSession,
  saveSession,
  signIn as apiSignIn,
  signOut as apiSignOut,
  type AuthSession,
} from '../lib/supabase'

export type TeamRole = 'owner' | 'staff'

export interface TeamMember {
  user_id: string
  email: string
  full_name: string
  role: TeamRole
  active: boolean
}

interface AuthValue {
  session: AuthSession | null
  member: TeamMember | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthValue | null>(null)

async function loadMember(session: AuthSession) {
  const rows = await request<TeamMember[]>(
    `/rest/v1/coffee_staff?select=*&user_id=eq.${encodeURIComponent(session.user.id)}&limit=1`,
    { method: 'GET' },
    session.access_token,
  )
  const row = rows[0]
  return row && row.active ? row : null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [member, setMember] = useState<TeamMember | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    restoreSession()
      .then(async (s) => {
        if (!alive || !s) return
        setSession(s)
        setMember(await loadMember(s).catch(() => null))
      })
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [])

  // Refresh the token a minute before it runs out so a long shift never gets logged out.
  useEffect(() => {
    if (!session) return
    const wait = Math.max(5, session.expires_at - Math.floor(Date.now() / 1000) - 60)
    const timer = window.setTimeout(() => {
      refreshSession(session)
        .then(setSession)
        .catch(() => {
          saveSession(null)
          setSession(null)
          setMember(null)
        })
    }, wait * 1000)
    return () => window.clearTimeout(timer)
  }, [session])

  const signIn = useCallback(async (email: string, password: string) => {
    const s = await apiSignIn(email, password)
    const m = await loadMember(s).catch(() => null)
    if (!m) {
      await apiSignOut(s)
      throw new Error('This account is not on the Rea’s team, or it has been turned off by the owner.')
    }
    setSession(s)
    setMember(m)
  }, [])

  const signOut = useCallback(async () => {
    try {
      await apiSignOut(session)
    } finally {
      setSession(null)
      setMember(null)
    }
  }, [session])

  const value = useMemo(
    () => ({ session, member, loading, signIn, signOut }),
    [session, member, loading, signIn, signOut],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider')
  return value
}
