import { useState, type FormEvent } from 'react'
import { CheckCircle2, Minus, Plus, ShoppingBag } from 'lucide-react'
import { useCart } from '../context/CartProvider'
import { shop } from '../data/shop'
import { cx, money } from '../lib/format'
import { itemImage } from '../lib/menu'
import { rpc } from '../lib/supabase'
import { Sheet } from './Sheet'

type Fulfillment = 'pickup' | 'dine-in' | 'delivery'
type Step = 'cart' | 'details' | 'done'

const OPTIONS: { id: Fulfillment; label: string; hint: string }[] = [
  { id: 'pickup', label: 'Pickup', hint: 'Ready in about 15 minutes' },
  { id: 'dine-in', label: 'Dine-in', hint: 'We bring it to your table' },
  { id: 'delivery', label: 'Delivery', hint: 'Within 5 km' },
]

export function CartDrawer({ onTrack }: { onTrack: (code: string, phone: string) => void }) {
  const { lines, total, open, setOpen, setQuantity, add, clear } = useCart()
  const [step, setStep] = useState<Step>('cart')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [type, setType] = useState<Fulfillment>('pickup')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [placed, setPlaced] = useState<{ code: string; total: number; phone: string } | null>(null)

  const close = () => {
    setOpen(false)
    if (step === 'done') setStep('cart')
    setError('')
  }

  const placeOrder = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const rows = await rpc<{ order_code: string; total: number }[]>('coffee_place_order', {
        p_name: name,
        p_phone: phone,
        p_fulfillment: type,
        p_address: type === 'delivery' ? address : null,
        p_notes: notes || null,
        p_items: lines.map((l) => ({ id: l.item.id, quantity: l.quantity })),
      })
      const result = rows[0]
      setPlaced({ code: result.order_code, total: Number(result.total), phone })
      clear()
      setNotes('')
      setStep('done')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Your order did not go through. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (step === 'done' && placed) {
    return (
      <Sheet open={open} onClose={close} title="Order placed">
        <div className="py-6 text-center">
          <CheckCircle2 className="mx-auto text-leaf" size={44} />
          <p className="mt-4 text-ink-soft">Your order code</p>
          <p className="font-display text-5xl font-extrabold tracking-tight">{placed.code}</p>
          <p className="mt-4 text-ink-soft">
            Total {money(placed.total)}. Show this code when you pay. {type === 'delivery' ? shop.deliveryNote : ''}
          </p>
          <div className="mt-8 flex flex-col gap-3">
            <button
              className="btn btn-primary"
              onClick={() => {
                close()
                onTrack(placed.code, placed.phone)
              }}
            >
              Track this order
            </button>
            <button className="btn btn-ghost" onClick={close}>
              Back to the menu
            </button>
          </div>
        </div>
      </Sheet>
    )
  }

  if (lines.length === 0) {
    return (
      <Sheet open={open} onClose={close} title="Your order">
        <div className="py-10 text-center">
          <ShoppingBag className="mx-auto text-ink-soft" size={36} />
          <p className="mt-4 font-medium">Nothing here yet</p>
          <p className="mt-1 text-sm text-ink-soft">Add something from the menu to start an order.</p>
          <a href="#menu" onClick={close} className="btn btn-primary mt-6">
            Browse the menu
          </a>
        </div>
      </Sheet>
    )
  }

  if (step === 'details') {
    return (
      <Sheet
        open={open}
        onClose={close}
        title="Your details"
        footer={
          <div className="flex gap-3">
            <button type="button" onClick={() => setStep('cart')} className="btn btn-ghost">
              Back
            </button>
            <button type="submit" form="checkout" disabled={busy} className="btn btn-primary flex-1">
              {busy ? 'Placing order…' : `Place order · ${money(total)}`}
            </button>
          </div>
        }
      >
        <form id="checkout" onSubmit={placeOrder} className="space-y-5">
          <fieldset>
            <legend className="label">How do you want it?</legend>
            <div className="grid grid-cols-3 gap-2">
              {OPTIONS.map((o) => (
                <label
                  key={o.id}
                  className={cx(
                    'cursor-pointer rounded-xl border p-3 text-center text-sm transition-colors',
                    type === o.id ? 'border-leaf bg-leaf/5 font-semibold' : 'border-line',
                  )}
                >
                  <input type="radio" name="type" value={o.id} checked={type === o.id} onChange={() => setType(o.id)} className="sr-only" />
                  {o.label}
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-ink-soft">{OPTIONS.find((o) => o.id === type)?.hint}</p>
          </fieldset>
          <label className="block">
            <span className="label">Your name</span>
            <input className="field" required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="block">
            <span className="label">Mobile number</span>
            <input
              className="field"
              required
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="0917 123 4567"
              pattern="[0-9+ \(\)\-]{7,20}"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <span className="mt-1 block text-xs text-ink-soft">We only use this to reach you about this order.</span>
          </label>
          {type === 'delivery' && (
            <label className="block">
              <span className="label">Delivery address</span>
              <textarea
                className="field h-auto min-h-20 py-2.5"
                required
                minLength={8}
                maxLength={200}
                autoComplete="street-address"
                placeholder="House no., street, barangay, landmark"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </label>
          )}
          <label className="block">
            <span className="label">
              Notes <span className="font-normal text-ink-soft">(optional)</span>
            </span>
            <input className="field" maxLength={300} placeholder="Less sugar, no ice, table 4…" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </label>
          <p className="rounded-lg bg-mist p-3 text-sm text-ink-soft">Pay with cash or GCash when you receive your order.</p>
          {error && (
            <p role="alert" className="rounded-lg bg-chili/10 p-3 text-sm text-chili">
              {error}
            </p>
          )}
        </form>
      </Sheet>
    )
  }

  return (
    <Sheet
      open={open}
      onClose={close}
      title="Your order"
      footer={
        <div>
          <div className="mb-3 flex justify-between text-base">
            <span>Total</span>
            <span className="font-bold">{money(total)}</span>
          </div>
          <button onClick={() => setStep('details')} className="btn btn-primary w-full">
            Continue to checkout
          </button>
        </div>
      }
    >
      <ul className="divide-y divide-line">
        {lines.map(({ item, quantity }) => {
          const img = itemImage(item)
          return (
            <li key={item.id} className="flex items-center gap-3 py-3">
              <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-mist">
                {img && <img src={img} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{item.name}</p>
                <p className="text-sm text-ink-soft">{money(item.price * quantity)}</p>
              </div>
              <div className="flex items-center rounded-full border border-line">
                <button onClick={() => setQuantity(item.id, quantity - 1)} className="grid size-8 place-items-center" aria-label={`One less ${item.name}`}>
                  <Minus size={14} />
                </button>
                <span className="w-6 text-center text-sm font-semibold">{quantity}</span>
                <button onClick={() => add(item)} className="grid size-8 place-items-center" aria-label={`One more ${item.name}`}>
                  <Plus size={14} />
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </Sheet>
  )
}
