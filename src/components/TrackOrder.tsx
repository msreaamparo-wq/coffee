import { useEffect, useState, type FormEvent } from 'react'
import { Check } from 'lucide-react'
import { cx, money, timeOfDay } from '../lib/format'
import { rpc } from '../lib/supabase'
import { Sheet } from './Sheet'

interface Tracked {
  order_code: string
  status: string
  total: number
  fulfillment_type: string
  created_at: string
  items: { name: string; quantity: number }[]
}

const STAGES = [
  { id: 'pending', label: 'Received' },
  { id: 'preparing', label: 'Being made' },
  { id: 'ready', label: 'Ready' },
  { id: 'completed', label: 'Done' },
]

export function TrackOrder({
  open,
  onClose,
  initial,
}: {
  open: boolean
  onClose: () => void
  initial?: { code: string; phone: string }
}) {
  const [code, setCode] = useState('')
  const [phone, setPhone] = useState('')
  const [order, setOrder] = useState<Tracked | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const lookup = async (c = code, p = phone) => {
    setError('')
    setBusy(true)
    try {
      const rows = await rpc<Tracked[]>('coffee_track_order', { p_code: c, p_phone: p })
      if (!rows[0]) throw new Error('No order matches that code and number. Check both and try again.')
      setOrder(rows[0])
    } catch (err) {
      setOrder(null)
      setError(err instanceof Error ? err.message : 'Could not check your order.')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (open && initial) {
      setCode(initial.code)
      setPhone(initial.phone)
      void lookup(initial.code, initial.phone)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initial])

  // Keep the status fresh while the panel is open.
  useEffect(() => {
    if (!open || !order || order.status === 'completed' || order.status === 'cancelled') return
    const id = window.setInterval(() => void lookup(order.order_code, phone), 20000)
    return () => window.clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, order?.order_code, order?.status])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    void lookup()
  }

  const reached = STAGES.findIndex((s) => s.id === order?.status)

  return (
    <Sheet open={open} onClose={onClose} title="Track your order">
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="label">Order code</span>
          <input className="field uppercase" required placeholder="R1202-3F1A" value={code} onChange={(e) => setCode(e.target.value)} />
        </label>
        <label className="block">
          <span className="label">Mobile number used for the order</span>
          <input className="field" required type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <button disabled={busy} className="btn btn-primary w-full">
          {busy ? 'Checking…' : 'Check status'}
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-chili/10 p-3 text-sm text-chili">
          {error}
        </p>
      )}
      {order && (
        <div className="mt-6 rounded-[var(--radius-panel)] border border-line p-5" aria-live="polite">
          <div className="flex items-baseline justify-between">
            <p className="font-display text-2xl font-bold">{order.order_code}</p>
            <p className="text-sm text-ink-soft">Placed {timeOfDay(order.created_at)}</p>
          </div>
          {order.status === 'cancelled' ? (
            <p className="mt-4 rounded-lg bg-chili/10 p-3 text-sm text-chili">
              This order was cancelled. Please message us if you were not expecting this.
            </p>
          ) : (
            <ol className="mt-5 space-y-3">
              {STAGES.map((s, i) => (
                <li key={s.id} className="flex items-center gap-3">
                  <span
                    className={cx(
                      'grid size-7 place-items-center rounded-full text-xs font-bold',
                      i <= reached ? 'bg-leaf text-white' : 'bg-mist text-ink-soft',
                    )}
                  >
                    {i < reached ? <Check size={14} /> : i + 1}
                  </span>
                  <span className={cx(i === reached ? 'font-semibold' : i > reached ? 'text-ink-soft' : '')}>
                    {s.id === 'ready' && order.fulfillment_type === 'delivery' ? 'On the way' : s.label}
                  </span>
                </li>
              ))}
            </ol>
          )}
          <p className="mt-5 border-t border-line pt-4 text-sm text-ink-soft">
            {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
            <br />
            Total <span className="font-semibold text-ink">{money(order.total)}</span>
          </p>
        </div>
      )}
    </Sheet>
  )
}
