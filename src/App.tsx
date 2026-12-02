import { useCallback, useEffect, useState } from 'react'
import { CartDrawer } from './components/CartDrawer'
import { Header } from './components/Header'
import { TrackOrder } from './components/TrackOrder'
import { AuthProvider, useAuth } from './context/AuthProvider'
import { CartProvider } from './context/CartProvider'
import { fetchMenu, type MenuItem } from './lib/menu'
import { About } from './sections/About'
import { Footer } from './sections/Footer'
import { Hero } from './sections/Hero'
import { HowItWorks } from './sections/HowItWorks'
import { Menu } from './sections/Menu'
import { Visit } from './sections/Visit'
import { Dashboard } from './team/Dashboard'
import { NewPassword } from './team/NewPassword'
import { TeamLogin } from './team/TeamLogin'

type View = 'site' | 'team' | 'reset'

function readView(): View {
  const team = new URLSearchParams(window.location.search).get('team')
  if (team === 'reset' || new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery') return 'reset'
  return team !== null ? 'team' : 'site'
}

function setUrl(view: View) {
  const search = view === 'site' ? '' : view === 'reset' ? '?team=reset' : '?team'
  window.history.pushState({}, '', window.location.pathname + search)
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Root />
      </CartProvider>
    </AuthProvider>
  )
}

function Root() {
  const { loading, member } = useAuth()
  const [view, setView] = useState<View>(readView)

  useEffect(() => {
    const onPop = () => setView(readView())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const go = useCallback((next: View) => {
    setUrl(next)
    setView(next)
    window.scrollTo(0, 0)
  }, [])

  if (loading && view !== 'site') {
    return <div className="grid min-h-dvh place-items-center bg-mist text-sm text-ink-soft">Loading…</div>
  }
  if (view === 'reset') return <NewPassword onDone={() => go('team')} />
  if (view === 'team') return member ? <Dashboard onWebsite={() => go('site')} /> : <TeamLogin onBack={() => go('site')} />
  return <Website onTeam={() => go('team')} />
}

function Website({ onTeam }: { onTeam: () => void }) {
  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [tracking, setTracking] = useState<{ open: boolean; initial?: { code: string; phone: string } }>({ open: false })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      setItems(await fetchMenu())
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please check your connection.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
    // Pick up "sold out" changes from the counter without a page refresh.
    const id = window.setInterval(() => document.visibilityState === 'visible' && void fetchMenu().then(setItems).catch(() => {}), 60000)
    return () => window.clearInterval(id)
  }, [load])

  const openTrack = () => setTracking({ open: true })

  return (
    <>
      <a
        href="#menu"
        className="sr-only z-[60] rounded-full bg-ink px-4 py-2 text-sm text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to the menu
      </a>
      <Header onTrack={openTrack} onTeam={onTeam} />
      <main>
        <Hero onTrack={openTrack} />
        <Menu items={items} loading={loading} error={error} onRetry={load} />
        <HowItWorks />
        <About />
        <Visit />
      </main>
      <Footer onTeam={onTeam} />
      <CartDrawer onTrack={(code, phone) => setTracking({ open: true, initial: { code, phone } })} />
      <TrackOrder open={tracking.open} initial={tracking.initial} onClose={() => setTracking({ open: false })} />
    </>
  )
}
