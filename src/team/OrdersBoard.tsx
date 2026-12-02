import { useEffect, useRef, useState } from 'react'
import { Bike, Phone, ShoppingBag, Utensils } from 'lucide-react'
import { cx, minutesSince, money, timeOfDay } from '../lib/format'
import { setOrderStatus, type Order, type OrderStatus } from '../lib/team'

const COLUMNS: { status: OrderStatus; title: string; next?: { to: OrderStatus; label: string } }[] = [
  { status: 'pending', title: 'New', next: { to: 'preparing', label: 'Start making' } },
  { status: 'preparing', title: 'Making', next: { to: 'ready', label: 'Mark ready' } },
  { status: 'ready', title: 'Ready', next: { to: 'completed', label: 'Hand over' } },
]

const TYPE_ICON = { pickup: ShoppingBag, 'dine-in': Utensils, delivery: Bike }

function beep() {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = 880
    gain.gain.setValueAtTime(0.15, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4)
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.4)
  } catch {
    /* sound is a nice-to-have */
  }
}

export function OrdersBoard({
  token,
  orders,
  onChange,
  lastSync,
}: {
  token: string
  orders: Order[]
  onChange: () => Promise<void>
  lastSync: Date | null
}) {
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')
  const [, tick] = useState(0)
  const seen = useRef<Set<string> | null>(null)

  // Re-render every 30 s so "waiting" times stay current.
  useEffect(() => {
    const id = window.setInterval(() => tick((n) => n + 1), 30000)
    return () => window.clearInterval(id)
  }, [])

  // Chime when a new order arrives (not on first load).
  useEffect(() => {
    const ids = new Set(orders.filter((o) => o.status === 'pending').map((o) => o.id))
    if (seen.current && [...ids].some((id) => !seen.current!.has(id))) beep()
    seen.current = new Set([...(seen.current ?? []), ...ids])
  }, [orders])

  const move = async (order: Order, status: OrderStatus) => {
    setBusyId(order.id)
    setError('')
    try {
      await setOrderStatus(token, order.id, status)
      await onChange()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not update the order.')
    } finally {
      setBusyId('')
    }
  }

  const today = new Date().toDateString()
  const doneToday = orders.filter(
    (o) => (o.status === 'completed' || o.status === 'cancelled') && new Date(o.created_at).toDateString() === today,
  )

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Orders</h1>
          <p className="text-sm text-ink-soft">
            Updates every 10 seconds{lastSync ? `. Last checked ${timeOfDay(lastSync.toISOString())}` : ''}.
          </p>
        </div>
        <button onClick={() => void onChange()} className="btn btn-ghost h-9 text-xs">
          Refresh now
        </button>
      </div>
      {error && <p className="mb-4 rounded-lg bg-chili/10 p-3 text-sm text-chili">{error}</p>}

      <div className="grid gap-5 lg:grid-cols-3">
        {COLUMNS.map((col) => {
          const list = orders.filter((o) => o.status === col.status).sort((a, b) => a.created_at.localeCompare(b.created_at))
          return (
            <section key={col.status} aria-labelledby={`col-${col.status}`}>
              <h2 id={`col-${col.status}`} className="mb-3 flex items-center gap-2 font-semibold">
                {col.title}
                <span className="rounded-full bg-white px-2 text-xs text-ink-soft">{list.length}</span>
              </h2>
              <div className="space-y-3">
                {list.length === 0 && (
                  <p className="rounded-xl border border-dashed border-line p-5 text-center text-sm text-ink-soft">Nothing here</p>
                )}
                {list.map((o) => {
                  const wait = minutesSince(o.created_at)
                  const Icon = TYPE_ICON[o.fulfillment_type]
                  return (
                    <article key={o.id} className="rounded-xl border border-line bg-white p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-display text-lg font-bold">{o.order_code}</p>
                          <p className="text-sm">{o.customer_name}</p>
                        </div>
                        <span
                          className={cx(
                            'rounded-md px-2 py-0.5 text-xs font-semibold',
                            wait >= 20 ? 'bg-chili/10 text-chili' : wait >= 10 ? 'bg-calamansi-soft text-tablea' : 'bg-mist text-ink-soft',
                          )}
                          title={`Placed ${timeOfDay(o.created_at)}`}
                        >
                          {wait} min
                        </span>
                      </div>
                      <ul className="mt-3 space-y-0.5 text-sm">
                        {o.items.map((i) => (
                          <li key={i.id}>
                            <span className="font-semibold">{i.quantity}×</span> {i.name}
                          </li>
                        ))}
                      </ul>
                      {o.notes && <p className="mt-2 rounded-md bg-calamansi-soft px-2 py-1 text-sm">Note: {o.notes}</p>}
                      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft">
                        <span className="inline-flex items-center gap-1 capitalize">
                          <Icon size={13} /> {o.fulfillment_type}
                        </span>
                        <a href={`tel:${o.customer_phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1 hover:text-ink">
                          <Phone size={13} /> {o.customer_phone}
                        </a>
                        <span className="font-semibold text-ink">{money(o.total)}</span>
                      </div>
                      {o.delivery_address && <p className="mt-1 text-xs text-ink-soft">{o.delivery_address}</p>}
                      <div className="mt-4 flex gap-2">
                        {col.next && (
                          <button disabled={busyId === o.id} onClick={() => void move(o, col.next!.to)} className="btn btn-primary h-9 flex-1 text-xs">
                            {col.next.label}
                          </button>
                        )}
                        <button
                          disabled={busyId === o.id}
                          onClick={() => window.confirm(`Cancel order ${o.order_code}?`) && void move(o, 'cancelled')}
                          className="btn btn-ghost h-9 text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      <section className="mt-10">
        <h2 className="mb-3 font-semibold">Finished today ({doneToday.length})</h2>
        {doneToday.length === 0 ? (
          <p className="text-sm text-ink-soft">Completed and cancelled orders from today will show here.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full text-left text-sm">
              <thead className="text-ink-soft">
                <tr className="border-b border-line">
                  <th className="px-4 py-2.5 font-medium">Code</th>
                  <th className="px-4 py-2.5 font-medium">Customer</th>
                  <th className="px-4 py-2.5 font-medium">Time</th>
                  <th className="px-4 py-2.5 font-medium">Total</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {doneToday.map((o) => (
                  <tr key={o.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-2.5 font-medium">{o.order_code}</td>
                    <td className="px-4 py-2.5">{o.customer_name}</td>
                    <td className="px-4 py-2.5">{timeOfDay(o.created_at)}</td>
                    <td className="px-4 py-2.5">{money(o.total)}</td>
                    <td className={cx('px-4 py-2.5 capitalize', o.status === 'cancelled' && 'text-chili')}>{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
