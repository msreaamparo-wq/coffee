import { useEffect, useState } from 'react'
import { LogIn, Menu as MenuIcon, ShoppingBag, X } from 'lucide-react'
import { useCart } from '../context/CartProvider'
import { openStatus } from '../data/shop'
import { cx } from '../lib/format'
import { Logo } from './Logo'

const links = [
  { href: '#menu', label: 'Menu' },
  { href: '#how', label: 'How to order' },
  { href: '#visit', label: 'Visit us' },
]

export function Header({ onTrack, onTeam }: { onTrack: () => void; onTeam: () => void }) {
  const { count, setOpen } = useCart()
  const [navOpen, setNavOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const status = openStatus()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={cx('sticky top-0 z-40 bg-white/95 backdrop-blur', scrolled && 'border-b border-line')}>
      <div className="wrap flex h-16 items-center gap-6">
        <a href="#top" aria-label="Rea's Coffee and Kitchen, back to top">
          <Logo />
        </a>
        <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium text-ink-soft hover:text-ink">
              {l.label}
            </a>
          ))}
          <button onClick={onTrack} className="text-sm font-medium text-ink-soft hover:text-ink">
            Track order
          </button>
        </nav>
        <span
          className={cx(
            'ml-auto hidden items-center gap-2 text-sm lg:inline-flex',
            status.open ? 'text-leaf' : 'text-ink-soft',
          )}
        >
          <span className={cx('size-2 rounded-full', status.open ? 'bg-leaf' : 'bg-ink-soft/50')} />
          {status.label}
        </span>
        <button
          onClick={onTeam}
          className="btn btn-ghost ml-auto hidden h-10 px-4 md:inline-flex lg:ml-0"
        >
          <LogIn size={16} /> Staff login
        </button>
        <button
          onClick={() => setOpen(true)}
          className="btn btn-primary ml-auto md:ml-0"
          aria-label={`Open your order, ${count} item${count === 1 ? '' : 's'}`}
        >
          <ShoppingBag size={17} />
          <span>Order</span>
          {count > 0 && (
            <span className="grid min-w-6 place-items-center rounded-full bg-calamansi px-1.5 text-xs font-bold text-ink">
              {count}
            </span>
          )}
        </button>
        <button
          className="grid size-10 place-items-center rounded-full border border-line md:hidden"
          onClick={() => setNavOpen((v) => !v)}
          aria-expanded={navOpen}
          aria-label={navOpen ? 'Close menu' : 'Open menu'}
        >
          {navOpen ? <X size={18} /> : <MenuIcon size={18} />}
        </button>
      </div>
      {navOpen && (
        <nav className="wrap flex flex-col border-t border-line pb-4 md:hidden" aria-label="Mobile">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setNavOpen(false)} className="py-3 text-base font-medium">
              {l.label}
            </a>
          ))}
          <button
            onClick={() => {
              setNavOpen(false)
              onTrack()
            }}
            className="py-3 text-left text-base font-medium"
          >
            Track order
          </button>
          <button
            onClick={() => {
              setNavOpen(false)
              onTeam()
            }}
            className="flex items-center gap-2 py-3 text-left text-base font-medium"
          >
            <LogIn size={17} /> Staff and owner login
          </button>
          <p className={cx('pt-2 text-sm', status.open ? 'text-leaf' : 'text-ink-soft')}>{status.label}</p>
        </nav>
      )}
    </header>
  )
}
