import { useState } from 'react'
import { MotionConfig } from 'motion/react'
import { AuthPage } from './components/AuthPage'
import { BackToTop } from './components/BackToTop'
import { Navbar } from './components/Navbar'
import { SceneBackdrop } from './components/SceneBackdrop'
import { SceneProvider } from './components/SceneProvider'
import { ToastProvider } from './components/ToastProvider'
import { AuthProvider } from './context/AuthProvider'
import { useAuth } from './context/AuthProvider'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { Experience } from './sections/Experience'
import { Footer } from './sections/Footer'
import { Gallery } from './sections/Gallery'
import { Hero } from './sections/Hero'
import { Menu } from './sections/Menu'
import { Testimonials } from './sections/Testimonials'

type AuthMode = 'login' | 'signup'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </MotionConfig>
  )
}

function AppContent() {
  const { loading } = useAuth()
  const [authMode, setAuthMode] = useState<AuthMode | null>(() => {
    const value = new URLSearchParams(window.location.search).get('auth')
    return value === 'login' || value === 'signup' ? value : null
  })

  const openAuth = (mode: AuthMode) => {
    const url = new URL(window.location.href)
    url.searchParams.set('auth', mode)
    window.history.replaceState({}, document.title, `${url.pathname}${url.search}${url.hash}`)
    setAuthMode(mode)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  const closeAuth = () => {
    const url = new URL(window.location.href)
    url.searchParams.delete('auth')
    window.history.replaceState({}, document.title, `${url.pathname}${url.search}${url.hash}`)
    setAuthMode(null)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  if (authMode) {
    return (
      <AuthPage
        mode={authMode}
        onModeChange={openAuth}
        onBack={closeAuth}
      />
    )
  }

  return (
    <SceneProvider>
      <ToastProvider>
        <SceneBackdrop />
        <a
          href="#main"
          className="sr-only rounded-full bg-cream px-5 py-3 text-sm font-semibold text-espresso focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60]"
        >
          Skip to content
        </a>
        <Navbar onOpenAuth={openAuth} authLoading={loading} />
        <main id="main" tabIndex={-1}>
          <Hero />
          <About />
          <Menu />
          <Experience />
          <Gallery />
          <Testimonials />
          <Contact />
        </main>
        <Footer />
        <BackToTop />
      </ToastProvider>
    </SceneProvider>
  )
}
