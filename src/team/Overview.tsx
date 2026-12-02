import { useMemo } from 'react'
import { cx, money, shortDate } from '../lib/format'
import type { MenuItem } from '../lib/menu'
import type { Order } from '../lib/team'

const manilaDay = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' })

export function Overview({
  orders,
  menu,
  onGo,
}: {
  orders: Order[]
  menu: MenuItem[]
  onGo: (tab: 'orders' | 'menu') => void
}) {
  const stats = useMemo(() => {
    const today = manilaDay(new Date())
    const valid = orders.filter((o) => o.status !== 'cancelled')
    const todays = valid.filter((o) => manilaDay(new Date(o.created_at)) === today)
    const sales = todays.reduce((s, o) => s + o.total, 0)

    // Last 7 days, oldest first.
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(Date.now() - (6 - i) * 86400000)
      const key = manilaDay(d)
      const dayOrders = valid.filter((o) => manilaDay(new Date(o.created_at)) === key)
      return { key, label: i === 6 ? 'Today' : shortDate(d.toISOString()), total: dayOrders.reduce((s, o) => s + o.total, 0), count: dayOrders.length }
    })

    const counts = new Map<string, { name: string; qty: number; revenue: number }>()
    valid.forEach((o) =>
      o.items.forEach((i) => {
        const row = counts.get(i.id) ?? { name: i.name, qty: 0, revenue: 0 }
        row.qty += i.quantity
        row.revenue += i.quantity * Number(i.unit_price)
        counts.set(i.id, row)
      }),
    )
    const best = [...counts.values()].sort((a, b) => b.qty - a.qty).slice(0, 5)

    const byType = (['pickup', 'dine-in', 'delivery'] as const).map((t) => ({ t, n: valid.filter((o) => o.fulfillment_type === t).length }))

    return {
      sales,
      count: todays.length,
      avg: todays.length ? sales / todays.length : 0,
      open: orders.filter((o) => ['pending', 'preparing', 'ready'].includes(o.status)).length,
      cancelledToday: orders.filter((o) => o.status === 'cancelled' && manilaDay(new Date(o.created_at)) === today).length,
      monthSales: valid.reduce((s, o) => s + o.total, 0),
      monthCount: valid.length,
      days,
      best,
      byType,
    }
  }, [orders])

  const peak = Math.max(1, ...stats.days.map((d) => d.total))
  const soldOut = menu.filter((m) => !m.available)

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Overview</h1>
      <p className="text-sm text-ink-soft">Today&rsquo;s numbers, Philippine time. Cancelled orders are not counted in sales.</p>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Sales today" value={money(stats.sales)} />
        <Stat label="Orders today" value={String(stats.count)} />
        <Stat label="Average order" value={money(stats.avg)} />
        <button onClick={() => onGo('orders')} className="text-left">
          <Stat label="Open right now" value={String(stats.open)} highlight={stats.open > 0} hint="Go to orders" />
        </button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="font-semibold">Sales, last 7 days</h2>
          <div className="mt-5 flex h-44 items-end gap-2" role="img" aria-label="Bar chart of daily sales for the last 7 days">
            {stats.days.map((d) => (
              <div key={d.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <span className="text-[11px] text-ink-soft">{d.total ? money(d.total) : ''}</span>
                <div
                  className={cx('w-full max-w-12 rounded-t-md', d.label === 'Today' ? 'bg-leaf' : 'bg-leaf/35')}
                  style={{ height: `${Math.max(2, (d.total / peak) * 100)}%` }}
                  title={`${d.label}: ${money(d.total)}, ${d.count} orders`}
                />
                <span className="text-[11px] text-ink-soft">{d.label}</span>
              </div>
            ))}
          </div>
          <p className="mt-4 border-t border-line pt-3 text-sm text-ink-soft">
            Last 30 days: <span className="font-semibold text-ink">{money(stats.monthSales)}</span> from {stats.monthCount} orders.
          </p>
        </section>

        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="font-semibold">Best sellers, last 30 days</h2>
          {stats.best.length === 0 ? (
            <p className="mt-3 text-sm text-ink-soft">Your best sellers will show here after the first orders.</p>
          ) : (
            <ol className="mt-3 space-y-2.5">
              {stats.best.map((b, i) => (
                <li key={b.name} className="flex items-center gap-3 text-sm">
                  <span className="w-4 text-ink-soft">{i + 1}</span>
                  <span className="flex-1 font-medium">{b.name}</span>
                  <span className="text-ink-soft">{b.qty} sold</span>
                  <span className="w-20 text-right">{money(b.revenue)}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="font-semibold">How customers order</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {stats.byType.map(({ t, n }) => (
              <li key={t} className="flex justify-between capitalize">
                <span>{t}</span>
                <span className="font-medium">{n}</span>
              </li>
            ))}
          </ul>
          {stats.cancelledToday > 0 && <p className="mt-3 text-sm text-chili">{stats.cancelledToday} cancelled today.</p>}
        </section>
        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="font-semibold">Sold out now</h2>
          {soldOut.length === 0 ? (
            <p className="mt-3 text-sm text-ink-soft">Everything on the menu is available.</p>
          ) : (
            <p className="mt-3 text-sm">{soldOut.map((m) => m.name).join(', ')}</p>
          )}
          <button onClick={() => onGo('menu')} className="mt-3 text-sm text-leaf underline underline-offset-2">
            Manage the menu
          </button>
        </section>
      </div>
    </div>
  )
}

function Stat({ label, value, hint, highlight }: { label: string; value: string; hint?: string; highlight?: boolean }) {
  return (
    <div className={cx('rounded-xl border bg-white p-4', highlight ? 'border-calamansi' : 'border-line')}>
      <p className="text-sm text-ink-soft">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold">{value}</p>
      {hint && <p className="mt-1 text-xs text-leaf">{hint}</p>}
    </div>
  )
}
