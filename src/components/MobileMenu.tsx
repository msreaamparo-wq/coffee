import { ArrowRight, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useRef, type MouseEvent } from 'react'
import { useAuth } from '../context/AuthProvider'
import { navLinks } from '../data/navigation'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { useScrollLock } from '../hooks/useScrollLock'
import { cn } from '../lib/cn'
import { easePremium } from '../lib/motion'
import { scrollToSection } from '../lib/scrollToSection'
import { Wordmark } from './Wordmark'

type AuthMode = 'login' | 'signup'

interface MobileMenuProps {
  open: boolean
  activeId: string
  onClose: () => void
  onOpenAuth: (mode: AuthMode) => void
}

export function MobileMenu({ open, activeId, onClose, onOpenAuth }: MobileMenuProps) {
  useScrollLock(open)

  return (
    <AnimatePresence>
      {open && <MobileMenuDialog activeId={activeId} onClose={onClose} onOpenAuth={onOpenAuth} />}
    </AnimatePresence>
  )
}

function MobileMenuDialog({ activeId, onClose, onOpenAuth }: Omit<MobileMenuProps, 'open'>) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const { user, signOut } = useAuth()
  useFocusTrap(dialogRef, onClose)

  const navigate = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault()
    onClose()
    window.requestAnimationFrame(() => scrollToSection(id))
  }

  const chooseAuth = (mode: AuthMode) => {
    onClose()
    onOpenAuth(mode)
  }

  return (
    <motion.div
      ref={dialogRef}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      data-theme="dark"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: easePremium }}
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-espresso-deep text-cream"
    >
      <div className="container-x flex h-20 shrink-0 items-center justify-between">
        <Wordmark />
        <button type="button" onClick={onClose} aria-label="Close navigation menu" className="-mr-2 grid size-12 place-items-center rounded-full transition-colors hover:bg-cream/10">
          <X aria-hidden className="size-6" />
        </button>
      </div>

      <nav aria-label="Mobile" className="container-x flex flex-1 flex-col justify-center py-8">
        <ul>
          {navLinks.map(({ id, label }, index) => (
            <motion.li
              key={id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08 + index * 0.06, ease: easePremium }}
              className="border-b border-cream/15"
            >
              <a
                href={`#${id}`}
                onClick={(event) => navigate(event, id)}
                aria-current={activeId === id ? 'true' : undefined}
                className={cn(
                  'flex items-center justify-between py-4 font-serif text-[clamp(2.25rem,10vw,3.25rem)] leading-tight font-light transition-colors',
                  activeId === id ? 'text-beige italic' : 'text-cream hover:text-beige',
                )}
              >
                {label}
                <span className="eyebrow text-cream/60 not-italic">0{index + 1}</span>
              </a>
            </motion.li>
          ))}
        </ul>
      </nav>

      <div className="container-x shrink-0 space-y-4 pb-8">
        <a href="#menu" onClick={(event) => navigate(event, 'menu')} className="inline-flex h-12 w-full items-center justify-center rounded-full bg-cream text-sm font-semibold tracking-wide text-espresso transition-colors hover:bg-white">
          Explore Menu
        </a>
        {user ? (
          <div className="flex items-center justify-between border-t border-cream/15 pt-5">
            <span className="max-w-[65%] truncate text-sm text-cream/70">{user.email}</span>
            <button type="button" onClick={() => { onClose(); void signOut() }} className="text-sm font-semibold text-beige hover:text-cream">
              Sign out
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => chooseAuth('login')} className="inline-flex h-12 items-center justify-center rounded-full border border-cream/35 text-sm font-semibold transition-colors hover:bg-cream/10">
              Log in
            </button>
            <button type="button" onClick={() => chooseAuth('signup')} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-cream text-sm font-semibold text-espresso transition-colors hover:bg-white">
              Sign up <ArrowRight className="size-4" aria-hidden />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  )
}
