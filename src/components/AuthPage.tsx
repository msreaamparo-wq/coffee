import { ArrowLeft, ArrowRight, Coffee, Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useAuth } from '../context/AuthProvider'

type AuthMode = 'login' | 'signup'

interface AuthPageProps {
  mode: AuthMode
  onModeChange: (mode: AuthMode) => void
  onBack: () => void
}

export function AuthPage({ mode, onModeChange, onBack }: AuthPageProps) {
  const { user, signIn, signUp, signOut } = useAuth()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const isSignup = mode === 'signup'

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setNotice('')
    setLoading(true)

    try {
      if (isSignup) {
        const result = await signUp(email.trim(), password, fullName)
        setPassword('')
        setNotice(
          result.needsConfirmation
            ? 'Your account has been created. Check your inbox for the confirmation email, then come back and log in.'
            : 'Your account is ready. Welcome to KEMEN COFFEE.',
        )
      } else {
        await signIn(email.trim(), password)
        setNotice('You are now signed in. Welcome back.')
        setPassword('')
      }
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'We could not complete your request. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    setNotice('You have been signed out.')
  }

  return (
    <main className="min-h-screen bg-cream-light text-espresso">
      <div className="grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">
        <section
          data-theme="dark"
          className="relative flex min-h-[300px] flex-col justify-between overflow-hidden bg-espresso-deep px-7 py-8 text-cream sm:px-12 lg:min-h-screen lg:px-16 lg:py-12"
        >
          <div className="pointer-events-none absolute -right-28 -bottom-40 size-[28rem] rounded-full border border-cream/10" />
          <div className="pointer-events-none absolute -right-12 -bottom-24 size-[20rem] rounded-full border border-cream/10" />
          <a href="#home" onClick={(event) => { event.preventDefault(); onBack() }} className="relative inline-flex w-fit items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full border border-cream/25">
              <Coffee className="size-5" aria-hidden />
            </span>
            <span className="font-serif text-xl tracking-[0.14em]">KEMEN</span>
          </a>

          <div className="relative max-w-xl py-12 lg:py-0">
            <p className="eyebrow mb-5 text-beige">A PLACE TO SLOW DOWN</p>
            <h1 className="display-heading text-[clamp(3.2rem,7vw,6.4rem)] leading-[0.98]">
              Good coffee.
              <br />
              <span className="italic text-beige">Good company.</span>
            </h1>
            <p className="mt-7 max-w-sm text-sm leading-7 text-cream/70">
              Your next favourite cup is never far away. Sign in and make every visit feel familiar.
            </p>
          </div>

          <p className="relative eyebrow text-cream/45">BREWED WITH PASSION. SERVED WITH PURPOSE.</p>
        </section>

        <section className="flex min-h-[620px] flex-col px-6 py-7 sm:px-12 lg:min-h-screen lg:px-16 lg:py-12">
          <div className="flex items-center justify-between">
            <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-semibold text-coffee transition-colors hover:text-espresso">
              <ArrowLeft className="size-4" aria-hidden />
              Back to home
            </button>
            <span className="eyebrow text-coffee/65">KEMEN COFFEE</span>
          </div>

          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-14">
            {user ? (
              <div>
                <p className="eyebrow mb-4 text-coffee">YOUR ACCOUNT</p>
                <h2 className="display-heading text-5xl leading-tight">Welcome back.</h2>
                <p className="mt-4 text-sm leading-6 text-espresso/65">
                  You are signed in as <span className="font-semibold text-espresso">{user.email}</span>.
                </p>
                <button type="button" onClick={onBack} className="mt-9 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-espresso px-6 text-sm font-semibold text-cream transition-colors hover:bg-coffee">
                  Continue to KEMEN COFFEE <ArrowRight className="size-4" aria-hidden />
                </button>
                <button type="button" onClick={handleSignOut} className="mt-4 w-full py-3 text-sm font-semibold text-coffee hover:text-espresso">
                  Sign out
                </button>
              </div>
            ) : (
              <>
                <p className="eyebrow mb-4 text-coffee">{isSignup ? 'BECOME PART OF KEMEN' : 'WELCOME BACK'}</p>
                <h2 className="display-heading text-5xl leading-tight sm:text-6xl">
                  {isSignup ? 'Create an account.' : 'Sign in.'}
                </h2>
                <p className="mt-4 text-sm leading-6 text-espresso/60">
                  {isSignup
                    ? 'Join us for good coffee and familiar moments.'
                    : 'Your coffee corner is just a sign-in away.'}
                </p>

                <div className="mt-8 grid grid-cols-2 border-b border-espresso/15">
                  <button type="button" onClick={() => { onModeChange('login'); setError(''); setNotice('') }} className={`border-b-2 pb-3 text-sm font-semibold transition-colors ${!isSignup ? 'border-espresso text-espresso' : 'border-transparent text-espresso/45 hover:text-espresso'}`}>
                    Log in
                  </button>
                  <button type="button" onClick={() => { onModeChange('signup'); setError(''); setNotice('') }} className={`border-b-2 pb-3 text-sm font-semibold transition-colors ${isSignup ? 'border-espresso text-espresso' : 'border-transparent text-espresso/45 hover:text-espresso'}`}>
                    Sign up
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                  {isSignup && (
                    <label className="block">
                      <span className="mb-2 block text-xs font-semibold tracking-wide text-espresso/75">FULL NAME</span>
                      <span className="flex h-12 items-center gap-3 border-b border-espresso/20 focus-within:border-coffee">
                        <UserRound className="size-4 shrink-0 text-coffee/70" aria-hidden />
                        <input value={fullName} onChange={(event) => setFullName(event.target.value)} autoComplete="name" required placeholder="Your name" className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-espresso/35" />
                      </span>
                    </label>
                  )}

                  <label className="block">
                    <span className="mb-2 block text-xs font-semibold tracking-wide text-espresso/75">EMAIL ADDRESS</span>
                    <span className="flex h-12 items-center gap-3 border-b border-espresso/20 focus-within:border-coffee">
                      <Mail className="size-4 shrink-0 text-coffee/70" aria-hidden />
                      <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required placeholder="you@example.com" className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-espresso/35" />
                    </span>
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-xs font-semibold tracking-wide text-espresso/75">PASSWORD</span>
                    <span className="flex h-12 items-center gap-3 border-b border-espresso/20 focus-within:border-coffee">
                      <LockKeyhole className="size-4 shrink-0 text-coffee/70" aria-hidden />
                      <input type={showPassword ? 'text' : 'password'} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={isSignup ? 'new-password' : 'current-password'} minLength={8} required placeholder="At least 8 characters" className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-espresso/35" />
                      <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="grid size-9 place-items-center text-coffee/70 hover:text-espresso">
                        {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                      </button>
                    </span>
                  </label>

                  {error && <p role="alert" className="border-l-2 border-red-700 pl-3 text-sm leading-6 text-red-800">{error}</p>}
                  {notice && <p role="status" className="border-l-2 border-coffee pl-3 text-sm leading-6 text-coffee">{notice}</p>}

                  <button type="submit" disabled={loading} className="mt-2 inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-espresso px-6 text-sm font-semibold text-cream transition-colors hover:bg-coffee disabled:cursor-wait disabled:opacity-60">
                    {loading ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}
                    {!loading && <ArrowRight className="size-4" aria-hidden />}
                  </button>
                </form>

                {notice && !isSignup && (
                  <button type="button" onClick={onBack} className="mt-4 w-full py-2 text-sm font-semibold text-coffee hover:text-espresso">
                    Continue to home
                  </button>
                )}

                <p className="mt-8 text-center text-xs leading-5 text-espresso/45">
                  By continuing, you agree to use your account responsibly.
                </p>
              </>
            )}
          </div>

          <p className="text-center text-xs text-espresso/40">© {new Date().getFullYear()} KEMEN COFFEE</p>
        </section>
      </div>
    </main>
  )
}
