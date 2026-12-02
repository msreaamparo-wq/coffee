import { useEffect, useRef, useState } from 'react'
import { MenuItemRow } from '../components/MenuItemRow'
import { cx } from '../lib/format'
import { CATEGORIES, type Category, type MenuItem } from '../lib/menu'

interface Props {
  items: MenuItem[]
  loading: boolean
  error: string
  onRetry: () => void
}

export function Menu({ items, loading, error, onRetry }: Props) {
  const [active, setActive] = useState<Category>('coffee')
  const refs = useRef<Partial<Record<Category, HTMLElement | null>>>({})

  // Highlight the tab of the category currently on screen.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (top) setActive(top.target.id.replace('cat-', '') as Category)
      },
      { rootMargin: '-140px 0px -55% 0px' },
    )
    Object.values(refs.current).forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [items.length])

  return (
    <section id="menu" className="border-t border-line bg-white">
      <div className="wrap pt-16 md:pt-20">
        <h2 className="heading text-4xl md:text-5xl">Menu</h2>
        <p className="mt-3 max-w-xl text-ink-soft">
          Prices are in pesos. Add what you like, then tap Order at the top to check out.
        </p>
      </div>

      <div className="sticky top-16 z-30 mt-8 border-b border-line bg-white/95 backdrop-blur">
        <div className="wrap flex gap-1 overflow-x-auto py-2 [scrollbar-width:none]" role="tablist" aria-label="Menu categories">
          {CATEGORIES.map((c) => (
            <a
              key={c.id}
              href={`#cat-${c.id}`}
              role="tab"
              aria-selected={active === c.id}
              className={cx(
                'shrink-0 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors',
                active === c.id ? 'bg-ink text-white' : 'text-ink-soft hover:bg-mist hover:text-ink',
              )}
            >
              {c.label}
            </a>
          ))}
        </div>
      </div>

      <div className="wrap pb-20">
        {loading && items.length === 0 && (
          <div className="grid gap-x-12 md:grid-cols-2" aria-label="Loading menu">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex animate-pulse gap-4 py-5">
                <div className="size-24 rounded-[var(--radius-photo)] bg-mist sm:size-28" />
                <div className="flex-1 space-y-2 pt-2">
                  <div className="h-4 w-1/2 rounded bg-mist" />
                  <div className="h-3 w-3/4 rounded bg-mist" />
                </div>
              </div>
            ))}
          </div>
        )}
        {error && items.length === 0 && (
          <div className="mt-10 rounded-[var(--radius-panel)] bg-mist p-6">
            <p className="font-medium">The menu did not load.</p>
            <p className="mt-1 text-sm text-ink-soft">{error}</p>
            <button onClick={onRetry} className="btn btn-primary mt-4">
              Try again
            </button>
          </div>
        )}
        {CATEGORIES.map((c) => {
          const list = items.filter((i) => i.category === c.id)
          if (list.length === 0) return null
          return (
            <section
              key={c.id}
              id={`cat-${c.id}`}
              ref={(el) => void (refs.current[c.id] = el)}
              className="scroll-mt-32 pt-10"
              aria-labelledby={`cat-${c.id}-title`}
            >
              <h3 id={`cat-${c.id}-title`} className="heading text-2xl">
                {c.label}
              </h3>
              <div className="grid gap-x-12 divide-y divide-line md:grid-cols-2 md:divide-y-0">
                {list.map((item) => (
                  <div key={item.id} className="md:border-b md:border-line">
                    <MenuItemRow item={item} />
                  </div>
                ))}
              </div>
            </section>
          )
        })}
      </div>
    </section>
  )
}
