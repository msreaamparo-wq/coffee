import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState, type FormEvent } from 'react'
import { MenuStage } from '../components/MenuStage'
import { ProductCard } from '../components/ProductCard'
import { Reveal } from '../components/Reveal'
import { drinks, menuFilters } from '../data/menu'
import { cn } from '../lib/cn'
import { easePremium } from '../lib/motion'
import { submitGuestOrder, type CartLine } from '../lib/orders'
import type { Drink, MenuFilter } from '../types'

export function Menu() {
  const [activeFilter, setActiveFilter] = useState<MenuFilter>('all')
  const [cart, setCart] = useState<CartLine[]>([])
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [phone, setPhone] = useState('')
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('pickup')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [orderReference, setOrderReference] = useState('')

  const visibleDrinks =
    activeFilter === 'all' ? drinks : drinks.filter(({ category }) => category === activeFilter)
  const total = useMemo(
    () => cart.reduce((sum, line) => sum + line.drink.price * line.quantity, 0),
    [cart],
  )
  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0)

  const addToCart = (drink: Drink) => {
    setOrderReference('')
    setCart((current) => {
      const existing = current.find((line) => line.drink.id === drink.id)
      return existing
        ? current.map((line) => line.drink.id === drink.id ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current, { drink, quantity: 1 }]
    })
  }

  const changeQuantity = (id: string, change: number) => {
    setCart((current) => current
      .map((line) => line.drink.id === id ? { ...line, quantity: line.quantity + change } : line)
      .filter((line) => line.quantity > 0))
  }

  const placeOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    if (!cart.length) return
    setSubmitting(true)
    try {
      const reference = await submitGuestOrder({
        customer_name: customerName.trim(),
        customer_phone: phone.trim(),
        fulfillment_type: fulfillment,
        delivery_address: fulfillment === 'delivery' ? address.trim() : null,
        notes: notes.trim() || null,
        items: cart.map(({ drink, quantity }) => ({
          product_id: drink.id,
          name: drink.name,
          quantity,
          unit_price: drink.price,
        })),
        total,
      })
      setOrderReference(reference)
      setCart([])
      setCustomerName('')
      setPhone('')
      setAddress('')
      setNotes('')
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to place your order. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="menu" aria-labelledby="menu-heading">
      <MenuStage />
      <div className="section-pad rounded-t-[2rem] bg-cream/(--section-veil) md:rounded-t-[3rem]">
        <div className="container-x relative z-10">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter drinks by category">
              {menuFilters.map(({ value, label }) => {
                const active = activeFilter === value
                return (
                  <button key={value} type="button" aria-pressed={active} onClick={() => setActiveFilter(value)}
                    className={cn('relative isolate h-11 rounded-full px-4 text-sm font-semibold transition-colors', active ? 'bg-espresso text-cream' : 'text-espresso hover:bg-espresso/8')}>
                    {label}
                  </button>
                )
              })}
            </div>
            <button type="button" onClick={() => setCheckoutOpen(true)}
              className="inline-flex h-11 items-center gap-3 rounded-full bg-espresso px-5 text-sm font-semibold text-cream transition-colors hover:bg-coffee">
              Your order <span className="grid size-6 place-items-center rounded-full bg-cream text-xs text-espresso">{itemCount}</span>
            </button>
          </div>

          <p aria-live="polite" className="sr-only">Showing {visibleDrinks.length} drinks</p>
          <Reveal delay={0.1}>
            <motion.ul layout className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {visibleDrinks.map((drink) => (
                  <motion.li key={drink.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.45, ease: easePremium }}>
                    <ProductCard drink={drink} onAdd={addToCart} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ul>
          </Reveal>

          <p className="mt-14 text-sm text-coffee">Choose your drinks, then place an order as a guest. No account or password needed.</p>
        </div>
      </div>

      {checkoutOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-espresso/75 p-0 backdrop-blur-md sm:p-5" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCheckoutOpen(false) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="checkout-heading" className="h-full max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-none border border-espresso/10 bg-cream-light p-5 text-espresso shadow-2xl sm:rounded-3xl sm:p-8 lg:p-10">
            <div className="mx-auto flex max-w-4xl items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-coffee">KEMEN COFFEE</p>
                <h2 id="checkout-heading" className="mt-2 font-serif text-4xl font-normal">Your order</h2>
                <p className="mt-2 text-sm text-espresso/60">Checkout as a guest. No sign-in required.</p>
              </div>
              <button type="button" onClick={() => setCheckoutOpen(false)} aria-label="Close checkout" className="grid size-10 place-items-center rounded-full border border-espresso/20 text-xl">×</button>
            </div>

            {orderReference ? (
              <div className="mt-8 border-y border-espresso/15 py-8">
                <p className="eyebrow text-coffee">ORDER RECEIVED</p>
                <h3 className="mt-3 font-serif text-3xl">Thank you!</h3>
                <p className="mt-3 text-sm leading-6 text-espresso/70">Your order has been sent to KEMEN COFFEE. Keep this reference for your records:</p>
                <p className="mt-3 break-all font-mono text-sm font-semibold">{orderReference}</p>
                <button type="button" onClick={() => { setOrderReference(''); setCheckoutOpen(false) }} className="mt-7 h-12 rounded-full bg-espresso px-6 text-sm font-semibold text-cream">Continue browsing</button>
              </div>
            ) : (
              <form onSubmit={placeOrder} className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.85fr)] lg:items-start">
                <div className="space-y-7">
                  <div>
                    <p className="eyebrow text-coffee">01 · CUSTOMER DETAILS</p>
                    <h3 className="mt-2 font-serif text-2xl">Who is placing the order?</h3>
                  </div>
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                    <label className="block text-sm font-semibold">Full name
                      <input required minLength={2} maxLength={120} value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Enter your name" className="mt-2 h-12 w-full rounded-xl border border-espresso/15 bg-white/55 px-4 font-normal outline-none transition focus:border-coffee" />
                    </label>
                    <label className="block text-sm font-semibold">Contact number
                      <input required minLength={7} maxLength={30} type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="09XX XXX XXXX" className="mt-2 h-12 w-full rounded-xl border border-espresso/15 bg-white/55 px-4 font-normal outline-none transition focus:border-coffee" />
                    </label>
                  </div>
                  <fieldset>
                    <legend className="mb-3 text-sm font-semibold">02 · HOW WILL YOU RECEIVE IT?</legend>
                    <div className="grid grid-cols-2 gap-3">
                      <button type="button" onClick={() => setFulfillment('pickup')} aria-pressed={fulfillment === 'pickup'} className={cn('h-12 rounded-xl border text-sm font-semibold transition-colors', fulfillment === 'pickup' ? 'border-espresso bg-espresso text-cream' : 'border-espresso/20 bg-white/40 hover:border-espresso/50')}>Pickup</button>
                      <button type="button" onClick={() => setFulfillment('delivery')} aria-pressed={fulfillment === 'delivery'} className={cn('h-12 rounded-xl border text-sm font-semibold transition-colors', fulfillment === 'delivery' ? 'border-espresso bg-espresso text-cream' : 'border-espresso/20 bg-white/40 hover:border-espresso/50')}>Delivery</button>
                    </div>
                  </fieldset>
                  {fulfillment === 'delivery' && (
                    <label className="block text-sm font-semibold">Delivery address
                      <textarea required minLength={8} maxLength={500} value={address} onChange={(event) => setAddress(event.target.value)} placeholder="House number, street, barangay, town" rows={3} className="mt-2 w-full rounded-xl border border-espresso/15 bg-white/55 px-4 py-3 font-normal outline-none focus:border-coffee" />
                    </label>
                  )}
                  <label className="block text-sm font-semibold">Order notes <span className="font-normal text-espresso/50">(optional)</span>
                    <textarea maxLength={500} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Special instructions or preferences" rows={3} className="mt-2 w-full rounded-xl border border-espresso/15 bg-white/55 px-4 py-3 font-normal outline-none focus:border-coffee" />
                  </label>
                </div>

                <aside className="rounded-2xl border border-espresso/10 bg-beige/35 p-5 sm:p-6">
                  <p className="eyebrow text-coffee">03 · REVIEW</p>
                  <h3 className="mt-2 font-serif text-2xl">Order summary</h3>
                  <p className="mt-1 text-sm text-espresso/55">{itemCount} {itemCount === 1 ? 'item' : 'items'} in your order</p>
                  <div className="mt-5 divide-y divide-espresso/10">
                    {cart.length ? cart.map(({ drink, quantity }) => (
                      <div key={drink.id} className="flex items-center justify-between gap-3 py-4 first:pt-0">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold leading-snug">{drink.name}</p>
                          <p className="mt-1 text-sm text-coffee">₱{drink.price} each</p>
                          <p className="mt-1 text-sm font-semibold tabular-nums">₱{(drink.price * quantity).toLocaleString('en-PH')}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2 rounded-full border border-espresso/15 bg-white/65 p-1">
                          <button type="button" aria-label={`Remove one ${drink.name}`} onClick={() => changeQuantity(drink.id, -1)} className="grid size-8 place-items-center rounded-full hover:bg-beige">−</button>
                          <span className="w-5 text-center text-sm font-semibold tabular-nums">{quantity}</span>
                          <button type="button" aria-label={`Add one ${drink.name}`} onClick={() => changeQuantity(drink.id, 1)} className="grid size-8 place-items-center rounded-full hover:bg-beige">＋</button>
                        </div>
                      </div>
                    )) : <p className="py-5 text-sm text-espresso/65">Your order is empty. Close checkout and add a drink from the menu.</p>}
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-espresso/15 pt-5">
                    <span className="font-semibold">Total</span>
                    <span className="font-serif text-2xl tabular-nums">₱{total.toLocaleString('en-PH')}</span>
                  </div>
                  {error && <p role="alert" className="mt-4 border-l-2 border-red-700 pl-3 text-sm text-red-800">{error}</p>}
                  <button type="submit" disabled={!cart.length || submitting} className="mt-5 h-13 w-full rounded-full bg-espresso px-6 text-sm font-semibold text-cream transition-colors hover:bg-coffee disabled:cursor-not-allowed disabled:opacity-50">
                    {submitting ? 'Sending your order…' : 'Confirm and place order'}
                  </button>
                  <p className="mt-3 text-center text-xs leading-5 text-espresso/50">No account needed. Your details are used only to process this order.</p>
                </aside>
              </form>
            )}
          </section>
        </div>
      )}
    </section>
  )
}
