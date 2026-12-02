import { cx } from '../lib/format'

export function Logo({ className, light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={cx('inline-flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={light ? '#ffffff' : '#17241d'} />
        <path d="M8 12h13v6.5a6.5 6.5 0 0 1-13 0z" fill="#f2c230" />
        <path d="M21 13.5h1.6a2.9 2.9 0 0 1 0 5.8H21" fill="none" stroke="#f2c230" strokeWidth="1.8" />
      </svg>
      <span className="leading-none">
        <span className={cx('block font-display text-lg font-extrabold tracking-tight', light ? 'text-white' : 'text-ink')}>
          Rea&rsquo;s
        </span>
        <span className={cx('block text-[11px] font-medium', light ? 'text-white/70' : 'text-ink-soft')}>
          coffee &amp; kitchen
        </span>
      </span>
    </span>
  )
}
