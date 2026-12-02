import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { KeyRound, UserPlus } from 'lucide-react'
import type { TeamMember } from '../context/AuthProvider'
import { cx } from '../lib/format'
import { createStaff, fetchTeam, resetStaffPassword, setStaffActive } from '../lib/team'

export function TeamManager({ token, me }: { token: string; me: string }) {
  const [team, setTeam] = useState<TeamMember[]>([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const load = useCallback(async () => {
    try {
      setTeam(await fetchTeam(token))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load your team.')
    }
  }, [token])

  useEffect(() => {
    void load()
  }, [load])

  const run = async (id: string, fn: () => Promise<void>, done?: string) => {
    setBusy(id)
    setError('')
    setNotice('')
    try {
      await fn()
      await load()
      if (done) setNotice(done)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the change.')
    } finally {
      setBusy('')
    }
  }

  const add = (e: FormEvent) => {
    e.preventDefault()
    void run(
      'new',
      async () => {
        await createStaff(token, { email: email.trim(), full_name: name.trim(), password })
        setName('')
        setEmail('')
        setPassword('')
      },
      'Staff account created. Give them the email and temporary password so they can log in.',
    )
  }

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl font-bold">Team</h1>
      <p className="text-sm text-ink-soft">Staff can see and update orders and mark items sold out. Only you can see sales and change prices.</p>

      <form onSubmit={add} className="mt-6 rounded-xl border border-line bg-white p-5">
        <h2 className="flex items-center gap-2 font-semibold">
          <UserPlus size={18} /> Add a staff member
        </h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <label className="block">
            <span className="label">Name</span>
            <input className="field" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="block">
            <span className="label">Email</span>
            <input className="field" type="email" required autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="block">
            <span className="label">Temporary password</span>
            <input className="field" type="text" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
        </div>
        <button disabled={busy === 'new'} className="btn btn-primary mt-4">
          {busy === 'new' ? 'Creating…' : 'Create staff account'}
        </button>
      </form>

      {error && <p className="mt-4 rounded-lg bg-chili/10 p-3 text-sm text-chili">{error}</p>}
      {notice && <p className="mt-4 rounded-lg bg-leaf/10 p-3 text-sm text-leaf-dark">{notice}</p>}

      <div className="mt-6 overflow-hidden rounded-xl border border-line bg-white">
        {team.map((m) => (
          <div key={m.user_id} className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 last:border-0">
            <div className="min-w-48 flex-1">
              <p className="font-medium">
                {m.full_name} {m.user_id === me && <span className="text-ink-soft">(you)</span>}
              </p>
              <p className="text-xs text-ink-soft">{m.email}</p>
            </div>
            <span className={cx('rounded-md px-2 py-0.5 text-xs font-semibold', m.role === 'owner' ? 'bg-calamansi-soft text-tablea' : 'bg-mist text-ink-soft')}>
              {m.role === 'owner' ? 'Owner' : 'Staff'}
            </span>
            {m.role === 'staff' && (
              <>
                <button
                  disabled={busy === m.user_id}
                  onClick={() => {
                    const pw = window.prompt(`New password for ${m.full_name} (at least 8 characters):`)
                    if (pw) void run(m.user_id, () => resetStaffPassword(token, m.user_id, pw).then(() => undefined), `Password changed for ${m.full_name}.`)
                  }}
                  className="btn btn-ghost h-9 px-3 text-xs"
                >
                  <KeyRound size={14} /> New password
                </button>
                <button
                  disabled={busy === m.user_id}
                  onClick={() => void run(m.user_id, () => setStaffActive(token, m.user_id, !m.active))}
                  className={cx('btn h-9 px-3 text-xs', m.active ? 'btn-ghost' : 'btn-primary')}
                >
                  {m.active ? 'Turn off access' : 'Turn on access'}
                </button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
