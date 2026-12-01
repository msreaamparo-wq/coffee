import { categoryLabels } from '../data/menu'
import type { Drink } from '../types'
import { Picture } from './Picture'

export function ProductCard({ drink, quantity, onAdd }: { drink: Drink; quantity: number; onAdd: (drink: Drink) => void }) {
  return (
    <article className="group flex h-full flex-col">
      <div className="relative aspect-[4/4.4] overflow-hidden bg-[#eee7dc]">
        <Picture
          photo={drink.image}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
          className="size-full object-cover transition-transform duration-700 ease-premium group-hover:scale-[1.035]"
        />
        {quantity > 0 && (
          <span className="absolute left-3 top-3 grid min-w-7 place-items-center rounded-full bg-espresso px-2.5 py-1.5 text-xs font-semibold text-cream">
            {quantity} in order
          </span>
        )}
        <button
          type="button"
          onClick={() => onAdd(drink)}
          aria-label={`Add ${drink.name} to your order`}
          className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-full bg-cream-light text-espresso shadow-md transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream"
        >
          <span aria-hidden className="text-xl leading-none">+</span>
        </button>
      </div>

      <div className="flex items-start justify-between gap-3 pt-4">
        <div className="min-w-0">
          <p className="mb-1 text-[0.62rem] font-semibold uppercase tracking-[0.15em] text-coffee/70">
            {categoryLabels[drink.category]}
          </p>
          <h3 className="font-serif text-xl leading-tight font-normal text-espresso">
            {drink.name}
          </h3>
        </div>
        <p className="shrink-0 pt-1 text-sm font-semibold text-espresso tabular-nums">
          ₱{drink.price}
        </p>
      </div>
      <p className="mt-2 max-w-[34rem] text-sm leading-relaxed text-charcoal/65">{drink.description}</p>
    </article>
  )
}
