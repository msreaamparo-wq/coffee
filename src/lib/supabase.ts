const SUPABASE_URL = 'https://edidurmeizrdysihvhdl.supabase.co'
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_hmnDpc2lKJvH4GiUX8ljXg_kxn4W80q'
const STORAGE_KEY = 'kemen-coffee-auth'

export interface AuthUser { id: string; email?: string; user_metadata?: Record<string, unknown> }
export interface AuthSession { access_token: string; refresh_token: string; expires_at: number; token_type: string; user: AuthUser }
export type UserRole = 'admin' | 'staff' | 'customer'
export interface OrderRecord { id: string; customer_name: string; customer_phone: string; fulfillment_type: string; delivery_address: string | null; notes: string | null; items: unknown[]; total: number; status: string; created_at: string }

interface AuthResponse extends Partial<AuthSession> { message?: string; msg?: string; error_description?: string; error?: string; expires_in?: number }

function saveSession(session: AuthSession | null) {
  if (typeof window === 'undefined') return
  if (session) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
  else window.localStorage.removeItem(STORAGE_KEY)
}
function readSession(): AuthSession | null {
  try { const raw = window.localStorage.getItem(STORAGE_KEY); return raw ? JSON.parse(raw) as AuthSession : null }
  catch { saveSession(null); return null }
}
async function request<T>(url: string, options: RequestInit = {}, token?: string): Promise<T> {
  const response = await fetch(url, { ...options, headers: {
    apikey: SUPABASE_PUBLISHABLE_KEY, 'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers ?? {}),
  }})
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload.message ?? payload.msg ?? payload.error_description ?? payload.error ?? 'Request failed. Please try again.')
  return payload as T
}
function toSession(value: AuthResponse): AuthSession | null {
  if (!value.access_token || !value.refresh_token || !value.user) return null
  return { access_token: value.access_token, refresh_token: value.refresh_token,
    expires_at: value.expires_at ?? Math.floor(Date.now()/1000) + (value.expires_in ?? 3600),
    token_type: value.token_type ?? 'bearer', user: value.user as AuthUser }
}
async function refreshSession(session: AuthSession) {
  const value = await request<AuthResponse>(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`,
    { method:'POST', body: JSON.stringify({refresh_token:session.refresh_token}) })
  const next = toSession(value); if (!next) throw new Error('Session expired. Please sign in again.')
  saveSession(next); return next
}
async function readRedirectSession(): Promise<AuthSession | null> {
  const hash=window.location.hash; if (!hash.includes('access_token=')) return null
  const params=new URLSearchParams(hash.slice(1)); const access=params.get('access_token'), refresh=params.get('refresh_token')
  if (!access || !refresh) return null
  const user=await request<AuthUser>(`${SUPABASE_URL}/auth/v1/user`,{method:'GET'},access)
  const session:AuthSession={access_token:access,refresh_token:refresh,expires_at:Number(params.get('expires_at'))||Math.floor(Date.now()/1000)+Number(params.get('expires_in')??3600),token_type:params.get('token_type')??'bearer',user}
  window.history.replaceState({},document.title,`${window.location.pathname}${window.location.search}`);saveSession(session);return session
}
export async function initializeAuthSession():Promise<AuthSession|null>{
  try { const redirected=await readRedirectSession();if(redirected)return redirected
    const session=readSession();if(!session)return null
    if(session.expires_at<=Math.floor(Date.now()/1000)+60)return await refreshSession(session)
    return session
  } catch {saveSession(null);return null}
}
export async function signInWithEmail(email:string,password:string):Promise<AuthSession>{
  const value=await request<AuthResponse>(`${SUPABASE_URL}/auth/v1/token?grant_type=password`,
    {method:'POST',body:JSON.stringify({email,password})})
  const session=toSession(value);if(!session)throw new Error('Could not start your session.')
  saveSession(session);return session
}
export async function signOutFromSupabase(session:AuthSession|null){
  try {if(session?.access_token)await request(`${SUPABASE_URL}/auth/v1/logout`,{method:'POST'},session.access_token)}
  finally {saveSession(null)}
}
export async function refreshStoredSession(session:AuthSession){return refreshSession(session)}
export function clearStoredSession(){saveSession(null)}
export async function getUserRole(session:AuthSession):Promise<UserRole>{
  const rows=await request<{role:UserRole}[]>(`${SUPABASE_URL}/rest/v1/profiles?select=role&id=eq.${encodeURIComponent(session.user.id)}&limit=1`,{method:'GET'},session.access_token)
  return rows[0]?.role ?? 'customer'
}
export async function createStaff(session:AuthSession,input:{email:string;password:string;full_name:string}){
  return request<{success:boolean;staff:{email:string;full_name:string;role:string}}>(
    `${SUPABASE_URL}/functions/v1/create-staff`,{method:'POST',body:JSON.stringify(input)},session.access_token)
}
export async function getStaffOrders(session:AuthSession):Promise<OrderRecord[]>{
  return request<OrderRecord[]>(`${SUPABASE_URL}/rest/v1/orders?select=*&order=created_at.desc&limit=100`,{method:'GET'},session.access_token)
}
export async function updateOrderStatus(session:AuthSession,id:string,status:string){
  await request(`${SUPABASE_URL}/rest/v1/orders?id=eq.${encodeURIComponent(id)}`,{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({status})},session.access_token)
}

export async function sendPasswordRecovery(email:string){
  const redirectTo=`${window.location.origin}${window.location.pathname}?auth=login`
  await request(`${SUPABASE_URL}/auth/v1/recover?redirect_to=${encodeURIComponent(redirectTo)}`,
    {method:'POST',body:JSON.stringify({email})})
}
export async function updateUserPassword(session:AuthSession,password:string){
  await request(`${SUPABASE_URL}/auth/v1/user`,
    {method:'PUT',body:JSON.stringify({password})},session.access_token)
}
