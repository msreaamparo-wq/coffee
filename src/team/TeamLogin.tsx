import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { Logo } from '../components/Logo'
import { useAuth } from '../context/AuthProvider'
import { rpc, sendPasswordReset } from '../lib/supabase'
import { setupOwner } from '../lib/team'

type Mode = 'login' | 'forgot' | 'setup'

export function TeamLogin({ onBack }: { onBack: () => void }) {
  const { signIn } = useAuth()
  const [mode, setMode] = useState<Mode>('login')
  const [ownerExists, setOwnerExists] = useState(true)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    rpc<boolean>('coffee_owner_exists')
      .then((exists) => {
        setOwnerExists(exists)
        if (!exists) setMode('setup')
      })
      .catch(() => setOwnerExists(true))
  }, [])

  const run = async (fn: () => Promise<void>) => {
    setError('')
    setNotice('')
    setBusy(true)
    try {
      await fn()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (mode === 'login') return void run(() => signIn(email.trim(), password))
    if (mode === 'forgot')
      return void run(async () => {
        await sendPasswordReset(email.trim())
        setNotice('If that email is on the team, a reset link is on its way. Check your inbox and spam folder.')
      })
    return void run(async () => {
      if (password.length < 8) throw new Error('Use at least 8 characters for the password.')
      if (password !== confirm) throw new Error('The two passwords are different. Type them again.')
      await setupOwner({ email: email.trim(), full_name: name.trim(), password })
      await signIn(email.trim(), password)
    })
  }

  const titles: Record<Mode, { h: string; p: string; cta: string }> = {
    login: { h: 'Team login', p: 'For the owner and staff of Rea’s.', cta: 'Log in' },
    forgot: { h: 'Reset your password', p: 'We will email you a link to choose a new password.', cta: 'Send reset link' },
    setup: {
      h: 'Create the owner account',
      p: 'This only appears once, before any owner exists. Choose a password you will remember. After this, you add staff from the dashboard.',
      cta: 'Create owner account',
    },
  }
  const t = titles[mode]

  return (
    <main className="grid min-h-dvh place-items-center bg-mist px-5 py-10">
      <div className="w-full max-w-[400px]">
        <div className="mb-6 flex items-center justify-between">
          <Logo />
          <button onClick={onBack} className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink">
            <ArrowLeft size={15} /> Website
          </button>
        </div>
        <div className="rounded-[var(--radius-panel)] border border-line bg-white p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold">{t.h}</h1>
          <p className="mt-1.5 text-sm text-ink-soft">{t.p}</p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === 'setup' && (
              <label className="block">
                <span className="label">Your name</span>
                <input className="field" required minLength={2} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
              </label>
            )}
            <label className="block">
              <span className="label">Email</span>
              <input
                className="field"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            {mode !== 'forgot' && (
              <label className="block">
                <span className="label">Password</span>
                <span className="relative block">
                  <input
                    className="field pr-11"
                    type={show ? 'text' : 'password'}
                    required
                    minLength={mode === 'setup' ? 8 : undefined}
                    autoComplete={mode === 'setup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShow((v) => !v)}
                    className="absolute inset-y-0 right-0 grid w-11 place-items-center text-ink-soft"
                    aria-label={show ? 'Hide password' : 'Show password'}
                  >
                    {show ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </span>
              </label>
            )}
            {mode === 'setup' && (
              <label className="block">
                <span className="label">Type the password again</span>
                <input className="field" type={show ? 'text' : 'password'} required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
              </label>
            )}
            {error && (
              <p role="alert" className="rounded-lg bg-chili/10 p-3 text-sm text-chili">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="rounded-lg bg-leaf/10 p-3 text-sm text-leaf-dark">
                {notice}
              </p>
            )}
            <button disabled={busy} className="btn btn-primary w-full">
              {busy ? 'Please wait…' : t.cta}
            </button>
          </form>
          <div className="mt-5 flex flex-col gap-2 text-center text-sm">
            {mode === 'login' && (
              <button onClick={() => setMode('forgot')} className="text-ink-soft underline underline-offset-2 hover:text-ink">
                Forgot your password?
              </button>
            )}
            {mode !== 'login' && ownerExists && (
              <button onClick={() => setMode('login')} className="text-ink-soft underline underline-offset-2 hover:text-ink">
                Back to login
              </button>
            )}
          </div>
        </div>
        <p className="mt-5 text-center text-xs text-ink-soft">
          Customers do not need an account. Orders are placed from the menu.
        </p>
      </div>
    </main>
  )
}
