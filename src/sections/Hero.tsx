import { Clock, MapPin } from 'lucide-react'
import { HeroCup } from '../components/HeroCup'
import { openStatus, shop } from '../data/shop'

export function Hero({ onTrack }: { onTrack: () => void }) {
  const status = openStatus()
  return (
    <section id="top" className="wrap grid items-center gap-10 pt-8 pb-16 md:grid-cols-[1.1fr_1fr] md:gap-14 md:pt-14 md:pb-24">
      <div>
        <h1 className="heading text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-[4.4rem]">
          Coffee, pandesal and a proper lunch.
        </h1>
        <p className="mt-6 max-w-[34rem] text-lg text-ink-soft">
          A small caf&eacute; and kitchen in {shop.city}. Order ahead and pick it up, eat in, or have it delivered
          nearby.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#menu" className="btn btn-primary h-12 px-6 text-base">
            See the menu
          </a>
          <button onClick={onTrack} className="btn btn-ghost h-12 px-6 text-base">
            Track an order
          </button>
        </div>
        <dl className="mt-10 grid gap-3 text-sm text-ink-soft sm:grid-cols-2">
          <div className="flex gap-2.5">
            <Clock size={17} className="mt-0.5 shrink-0 text-leaf" />
            <div>
              <dt className="sr-only">Hours</dt>
              <dd>
                <span className="font-medium text-ink">{status.label}</span>
                <br />
                {status.hours}
              </dd>
            </div>
          </div>
          <div className="flex gap-2.5">
            <MapPin size={17} className="mt-0.5 shrink-0 text-leaf" />
            <div>
              <dt className="sr-only">Address</dt>
              <dd>
                <span className="font-medium text-ink">{shop.address}</span>
                <br />
                <a href="#visit" className="underline underline-offset-2 hover:text-ink">
                  Map and directions
                </a>
              </dd>
            </div>
          </div>
        </dl>
      </div>
      <HeroCup />
    </section>
  )
}
