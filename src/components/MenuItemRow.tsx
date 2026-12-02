import { Minus, Plus } from 'lucide-react'
import { useCart } from '../context/CartProvider'
import { cx, money } from '../lib/format'
import { itemImage, type MenuItem } from '../lib/menu'

export function MenuItemRow({ item }: { item: MenuItem }) {
  const { add, setQuantity, quantityOf } = useCart()
  const qty = quantityOf(item.id)
  const image = itemImage(item)

  return (
    <article className={cx('flex gap-4 py-5', !item.available && 'opacity-60')}>
      <div className="size-24 shrink-0 overflow-hidden rounded-[var(--radius-photo)] bg-mist sm:size-28">
        {image && (
          <img src={image} alt={item.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg leading-snug font-semibold">
            {item.name}
            {item.featured && (
              <span className="ml-2 inline-block rounded-md bg-calamansi-soft px-1.5 py-0.5 align-middle font-sans text-[11px] font-semibold text-tablea">
                Best seller
              </span>
            )}
          </h3>
          <p className="shrink-0 font-semibold">{money(item.price)}</p>
        </div>
        <p className="mt-1 text-sm text-ink-soft">{item.description}</p>
        <div className="mt-auto pt-3">
          {!item.available ? (
            <span className="text-sm font-medium text-chili">Sold out today</span>
          ) : qty === 0 ? (
            <button onClick={() => add(item)} className="btn btn-ghost h-9 px-4">
              <Plus size={15} /> Add
            </button>
          ) : (
            <div className="inline-flex items-center rounded-full border border-leaf" role="group" aria-label={`${item.name} quantity`}>
              <button onClick={() => setQuantity(item.id, qty - 1)} className="grid size-9 place-items-center text-leaf" aria-label="Remove one">
                <Minus size={15} />
              </button>
              <span className="min-w-7 text-center text-sm font-semibold" aria-live="polite">
                {qty}
              </span>
              <button onClick={() => add(item)} className="grid size-9 place-items-center text-leaf" aria-label="Add one">
                <Plus size={15} />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
