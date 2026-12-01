import { categoryLabels } from '../data/menu'
import type { Drink } from '../types'
import { Picture } from './Picture'

export function ProductCard({ drink, quantity, onAdd }: { drink: Drink; quantity: number; onAdd: (drink: Drink) => void }) {
  return (
    <article className="group flex h-full flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.35rem] bg-beige shadow-soft transition-shadow duration-500 ease-premium group-hover:shadow-lift">
        <Picture
          photo={drink.image}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
          className="size-full object-cover transition-transform duration-[900ms] ease-premium group-hover:scale-[1.045]"
        />
        <span className="eyebrow absolute left-4 top-4 rounded-full border border-white/30 bg-cream-light/90 px-3 py-2 !text-[0.6rem] !tracking-[0.16em] text-espresso shadow-sm backdrop-blur-md">
          {categoryLabels[drink.category]}
        </span>
        {quantity > 0 && (
          <span className="absolute bottom-4 left-4 rounded-full bg-espresso/90 px-3 py-2 text-[0.65rem] font-semibold tracking-[0.12em] text-cream shadow-lg backdrop-blur-md">
            {quantity} IN YOUR ORDER
          </span>
        )}
        <button
          type="button"
          onClick={() => onAdd(drink)}
          aria-label={`Add ${drink.name} to your order`}
          className="absolute bottom-4 right-4 grid size-12 place-items-center rounded-full border border-white/70 bg-cream-light text-espresso shadow-xl transition duration-300 hover:scale-105 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream"
        >
          <span aria-hidden className="text-2xl leading-none">＋</span>
        </button>
      </div>

      <div className="flex items-start justify-between gap-4 pt-5">
        <div className="min-w-0">
          <h3 className="font-serif text-[1.55rem] leading-tight font-normal text-espresso">
            {drink.name}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-charcoal/70">{drink.description}</p>
        </div>
        <p className="shrink-0 pt-1 font-sans text-base font-semibold text-coffee tabular-nums">
          ₱{drink.price}
        </p>
      </div>
      <p className="mt-3 text-xs tracking-[0.04em] text-coffee/80">{drink.notes}</p>
    </article>
  )
}
