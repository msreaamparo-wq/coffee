// Small Supabase REST client. No SDK, so the bundle stays light.
// The publishable key is safe in the browser; row-level security in the database decides who can do what.
export const SUPABASE_URL = 'https://okkftsurstnouvjvygre.supabase.co'
export const SUPABASE_KEY = 'sb_publishable_48hh1b9Y29lHu4Ku-hHICQ_oc5_L4ib'
const STORAGE_KEY = 'reas-coffee-session'

export interface AuthUser {
  id: string
  email?: string
}

export interface AuthSession {
  access_token: string
  refresh_token: string
  expires_at: number
  user: AuthUser
}

interface TokenResponse {
  access_token?: string
  refresh_token?: string
  expires_at?: number
  expires_in?: number
  user?: AuthUser
}

const FRIENDLY_ERRORS: Record<string, string> = {
  'Invalid login credentials': 'That email and password do not match. Check both and try again.',
  'Email not confirmed': 'This account has not been confirmed yet. Ask the owner to re-create it.',
}

export async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${SUPABASE_URL}${path}`, {
      ...options,
      headers: {
        apikey: SUPABASE_KEY,
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers ?? {}),
      },
    })
  } catch {
    throw new Error('No internet connection. Check your connection and try again.')
  }
  const text = await response.text()
  const payload = text ? safeJson(text) : null
  if (!response.ok) {
    const raw =
      payload?.error_description ?? payload?.msg ?? payload?.message ?? payload?.error ?? 'Something went wrong. Please try again.'
    throw new Error(FRIENDLY_ERRORS[raw] ?? raw)
  }
  return payload as T
}

function safeJson(text: string) {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

function toSession(value: TokenResponse): AuthSession {
  if (!value.access_token || !value.refresh_token || !value.user) {
    throw new Error('Could not start your session. Please sign in again.')
  }
  return {
    access_token: value.access_token,
    refresh_token: value.refresh_token,
    expires_at: value.expires_at ?? Math.floor(Date.now() / 1000) + (value.expires_in ?? 3600),
    user: { id: value.user.id, email: value.user.email },
  }
}

export function saveSession(session: AuthSession | null) {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* private mode: session lives in memory only */
  }
}

function readSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as AuthSession) : null
  } catch {
    return null
  }
}

export async function refreshSession(session: AuthSession) {
  const next = toSession(
    await request<TokenResponse>('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      body: JSON.stringify({ refresh_token: session.refresh_token }),
    }),
  )
  saveSession(next)
  return next
}

/** Picks up a session from a password-reset link, or the one saved on this device. */
export async function restoreSession(): Promise<AuthSession | null> {
  const hash = new URLSearchParams(window.location.hash.slice(1))
  const access = hash.get('access_token')
  const refresh = hash.get('refresh_token')
  try {
    if (access && refresh) {
      const user = await request<AuthUser>('/auth/v1/user', { method: 'GET' }, access)
      const session: AuthSession = {
        access_token: access,
        refresh_token: refresh,
        expires_at: Number(hash.get('expires_at')) || Math.floor(Date.now() / 1000) + 3600,
        user: { id: user.id, email: user.email },
      }
      window.history.replaceState({}, document.title, window.location.pathname + window.location.search)
      saveSession(session)
      return session
    }
    const saved = readSession()
    if (!saved) return null
    if (saved.expires_at <= Math.floor(Date.now() / 1000) + 60) return await refreshSession(saved)
    return saved
  } catch {
    saveSession(null)
    return null
  }
}

export async function signIn(email: string, password: string) {
  const session = toSession(
    await request<TokenResponse>('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  )
  saveSession(session)
  return session
}

export async function signOut(session: AuthSession | null) {
  try {
    if (session) await request('/auth/v1/logout', { method: 'POST' }, session.access_token)
  } finally {
    saveSession(null)
  }
}

export async function sendPasswordReset(email: string) {
  const redirectTo = `${window.location.origin}${window.location.pathname}?team=reset`
  await request(`/auth/v1/recover?redirect_to=${encodeURIComponent(redirectTo)}`, {
    method: 'POST',
    body: JSON.stringify({ email }),
  })
}

export async function changePassword(session: AuthSession, password: string) {
  await request('/auth/v1/user', { method: 'PUT', body: JSON.stringify({ password }) }, session.access_token)
}

/** Calls the coffee-team edge function (owner setup and staff accounts). */
export async function teamAction<T = { success: boolean }>(body: Record<string, unknown>, token?: string) {
  return request<T>('/functions/v1/coffee-team', { method: 'POST', body: JSON.stringify(body) }, token ?? SUPABASE_KEY)
}

export async function rpc<T>(name: string, args: Record<string, unknown> = {}, token?: string) {
  return request<T>(`/rest/v1/rpc/${name}`, { method: 'POST', body: JSON.stringify(args) }, token)
}
