const SUPABASE_URL = 'https://edidurmeizrdysihvhdl.supabase.co'
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_hmnDpc2lKJvH4GiUX8ljXg_kxn4W80q'

const STORAGE_KEY = 'kemen-coffee-auth'

export interface AuthUser {
  id: string
  email?: string
  user_metadata?: Record<string, unknown>
}

export interface AuthSession {
  access_token: string
  refresh_token: string
  expires_at: number
  token_type: string
  user: AuthUser
}

interface AuthResponse {
  access_token?: string
  refresh_token?: string
  expires_in?: number
  expires_at?: number
  token_type?: string
  user?: AuthUser
  message?: string
  msg?: string
  error_description?: string
  error?: string
}

function saveSession(session: AuthSession | null) {
  if (typeof window === 'undefined') return

  if (session) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  } else {
    window.localStorage.removeItem(STORAGE_KEY)
  }
}

function readSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as AuthSession) : null
  } catch {
    saveSession(null)
    return null
  }
}

async function authRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST'
    body?: Record<string, unknown>
    accessToken?: string
  } = {},
): Promise<T> {
  const response = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, {
    method: options.method ?? 'POST',
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      'Content-Type': 'application/json',
      ...(options.accessToken
        ? { Authorization: `Bearer ${options.accessToken}` }
        : {}),
    },
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  })

  const payload = (await response.json().catch(() => ({}))) as AuthResponse

  if (!response.ok) {
    throw new Error(
      payload.message ??
        payload.msg ??
        payload.error_description ??
        payload.error ??
        'Something went wrong. Please try again.',
    )
  }

  return payload as unknown as T
}

function toSession(response: AuthResponse): AuthSession | null {
  if (!response.access_token || !response.refresh_token || !response.user) {
    return null
  }

  return {
    access_token: response.access_token,
    refresh_token: response.refresh_token,
    expires_at:
      response.expires_at ??
      Math.floor(Date.now() / 1000) + (response.expires_in ?? 3600),
    token_type: response.token_type ?? 'bearer',
    user: response.user,
  }
}

async function refreshSession(session: AuthSession): Promise<AuthSession> {
  const response = await authRequest<AuthResponse>('token?grant_type=refresh_token', {
    body: { refresh_token: session.refresh_token },
  })
  const nextSession = toSession(response)

  if (!nextSession) {
    throw new Error('Your session expired. Please sign in again.')
  }

  saveSession(nextSession)
  return nextSession
}

async function readRedirectSession(): Promise<AuthSession | null> {
  const hash = window.location.hash
  if (!hash.includes('access_token=')) return null

  const params = new URLSearchParams(hash.slice(1))
  const accessToken = params.get('access_token')
  const refreshToken = params.get('refresh_token')

  if (!accessToken || !refreshToken) return null

  const user = await authRequest<AuthUser>('user', {
    method: 'GET',
    accessToken,
  })

  const session: AuthSession = {
    access_token: accessToken,
    refresh_token: refreshToken,
    expires_at:
      Number(params.get('expires_at')) ||
      Math.floor(Date.now() / 1000) + Number(params.get('expires_in') ?? 3600),
    token_type: params.get('token_type') ?? 'bearer',
    user,
  }

  const cleanUrl = `${window.location.pathname}${window.location.search}`
  window.history.replaceState({}, document.title, cleanUrl)
  saveSession(session)
  return session
}

export async function initializeAuthSession(): Promise<AuthSession | null> {
  try {
    const redirectedSession = await readRedirectSession()
    if (redirectedSession) return redirectedSession

    const session = readSession()
    if (!session) return null

    if (session.expires_at <= Math.floor(Date.now() / 1000) + 60) {
      return await refreshSession(session)
    }

    return session
  } catch {
    saveSession(null)
    return null
  }
}

export async function signUpWithEmail(
  email: string,
  password: string,
  fullName: string,
): Promise<{ session: AuthSession | null; needsConfirmation: boolean }> {
  const redirectTo = `${window.location.origin}${window.location.pathname}`
  const response = await authRequest<AuthResponse>(
    `signup?redirect_to=${encodeURIComponent(redirectTo)}`,
    {
      body: {
        email,
        password,
        data: { full_name: fullName.trim() },
      },
    },
  )

  const session = toSession(response)
  if (session) saveSession(session)

  return { session, needsConfirmation: !session }
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<AuthSession> {
  const response = await authRequest<AuthResponse>('token?grant_type=password', {
    body: { email, password },
  })
  const session = toSession(response)

  if (!session) {
    throw new Error('We could not start your session. Please try again.')
  }

  saveSession(session)
  return session
}

export async function signOutFromSupabase(session: AuthSession | null) {
  try {
    if (session?.access_token) {
      await authRequest('logout', { accessToken: session.access_token })
    }
  } finally {
    saveSession(null)
  }
}

export async function refreshStoredSession(session: AuthSession) {
  return refreshSession(session)
}

export function clearStoredSession() {
  saveSession(null)
}
