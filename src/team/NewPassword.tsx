import { useState, type FormEvent } from 'react'
import { Logo } from '../components/Logo'
import { useAuth } from '../context/AuthProvider'
import { changePassword } from '../lib/supabase'

/** Shown after someone opens a password-reset link from their email. */
export function NewPassword({ onDone }: { onDone: () => void }) {
  const { session } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    if (password.length < 8) return setError('Use at least 8 characters.')
    if (password !== confirm) return setError('The two passwords are different. Type them again.')
    if (!session) return setError('This reset link has expired. Ask for a new one from the login page.')
    setBusy(true)
    try {
      await changePassword(session, password)
      onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the new password.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-mist px-5">
      <div className="w-full max-w-[400px]">
        <Logo className="mb-6" />
        <form onSubmit={submit} className="space-y-4 rounded-[var(--radius-panel)] border border-line bg-white p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold">Choose a new password</h1>
          <label className="block">
            <span className="label">New password</span>
            <input className="field" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <label className="block">
            <span className="label">Type it again</span>
            <input className="field" type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </label>
          {error && (
            <p role="alert" className="rounded-lg bg-chili/10 p-3 text-sm text-chili">
              {error}
            </p>
          )}
          <button disabled={busy} className="btn btn-primary w-full">
            {busy ? 'Saving…' : 'Save new password'}
          </button>
        </form>
      </div>
    </main>
  )
}
