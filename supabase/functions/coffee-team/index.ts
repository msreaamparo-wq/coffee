import { createClient } from 'npm:@supabase/supabase-js@2'

// REA'S COFFEE team accounts.
// action 'setup-owner'  : creates the very first owner. Refused once an owner exists.
// action 'create-staff' : owner only. Creates a confirmed staff login.
// action 'reset-staff-password' : owner only. Sets a new password for a staff member.

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false, autoRefreshToken: false },
})

const emailOk = (v: unknown): v is string => typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length <= 160
const nameOk = (v: unknown): v is string => typeof v === 'string' && v.trim().length >= 2 && v.trim().length <= 80
const passOk = (v: unknown): v is string => typeof v === 'string' && v.length >= 8 && v.length <= 72

async function callerRole(req: Request) {
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
  if (!token) return null
  const { data, error } = await admin.auth.getUser(token)
  if (error || !data.user) return null
  const { data: row } = await admin.from('coffee_staff').select('role, active').eq('user_id', data.user.id).maybeSingle()
  return row?.active ? { id: data.user.id, role: row.role as string } : null
}

async function createLogin(email: string, password: string, fullName: string, role: 'owner' | 'staff') {
  const created = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: fullName } })
  if (created.error) {
    if (/already/i.test(created.error.message)) throw new Error('This email already has an account. Use a different email address.')
    throw new Error(created.error.message)
  }
  const { error } = await admin.from('coffee_staff').insert({ user_id: created.data.user.id, email, full_name: fullName, role, active: true })
  if (error) {
    await admin.auth.admin.deleteUser(created.data.user.id)
    throw new Error(error.message)
  }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  let body: Record<string, unknown>
  try { body = await req.json() } catch { return json({ error: 'Invalid request.' }, 400) }
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  try {
    if (body.action === 'setup-owner') {
      const { count } = await admin.from('coffee_staff').select('*', { count: 'exact', head: true }).eq('role', 'owner')
      if ((count ?? 0) > 0) return json({ error: 'An owner account already exists. Please sign in.' }, 409)
      if (!emailOk(email) || !nameOk(body.full_name) || !passOk(body.password)) return json({ error: 'Enter your name, a valid email and a password of at least 8 characters.' }, 400)
      await createLogin(email, body.password as string, (body.full_name as string).trim(), 'owner')
      return json({ success: true })
    }
    const caller = await callerRole(req)
    if (!caller || caller.role !== 'owner') return json({ error: 'Only the owner can manage staff accounts.' }, 403)
    if (body.action === 'create-staff') {
      if (!emailOk(email) || !nameOk(body.full_name) || !passOk(body.password)) return json({ error: 'Enter a name, a valid email and a temporary password of at least 8 characters.' }, 400)
      await createLogin(email, body.password as string, (body.full_name as string).trim(), 'staff')
      return json({ success: true })
    }
    if (body.action === 'reset-staff-password') {
      if (typeof body.user_id !== 'string' || !passOk(body.password)) return json({ error: 'Choose a password of at least 8 characters.' }, 400)
      const { data: row } = await admin.from('coffee_staff').select('role').eq('user_id', body.user_id).maybeSingle()
      if (row?.role !== 'staff') return json({ error: 'Staff member not found.' }, 404)
      const { error } = await admin.auth.admin.updateUserById(body.user_id, { password: body.password as string })
      if (error) throw new Error(error.message)
      return json({ success: true })
    }
    return json({ error: 'Unknown action.' }, 400)
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : 'Something went wrong.' }, 400)
  }
})
