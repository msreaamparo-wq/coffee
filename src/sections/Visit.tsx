import { Mail, MapPin, Phone } from 'lucide-react'
import { openStatus, shop } from '../data/shop'

export function Visit() {
  const status = openStatus()
  const map = `https://maps.google.com/maps?q=${encodeURIComponent(shop.mapQuery)}&z=14&output=embed`
  return (
    <section id="visit" className="border-t border-line">
      <div className="wrap grid gap-10 py-16 md:grid-cols-[1fr_1.3fr] md:py-24">
        <div>
          <h2 className="heading text-4xl md:text-5xl">Visit us</h2>
          <ul className="mt-8 space-y-5">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 shrink-0 text-leaf" size={20} />
              <div>
                <p className="font-medium">{shop.address}</p>
                <a
                  className="text-sm text-ink-soft underline underline-offset-2 hover:text-ink"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.mapQuery)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open in Google Maps
                </a>
              </div>
            </li>
            <li>
              <p className="font-medium">{status.hours}</p>
              <p className={status.open ? 'text-sm text-leaf' : 'text-sm text-ink-soft'}>{status.label}</p>
            </li>
            {shop.phone && (
              <li className="flex gap-3">
                <Phone className="mt-0.5 shrink-0 text-leaf" size={20} />
                <a href={`tel:${shop.phone.replace(/\s/g, '')}`} className="font-medium hover:underline">
                  {shop.phone}
                </a>
              </li>
            )}
            <li className="flex gap-3">
              <Mail className="mt-0.5 shrink-0 text-leaf" size={20} />
              <a href={`mailto:${shop.email}`} className="font-medium hover:underline">
                {shop.email}
              </a>
            </li>
          </ul>
        </div>
        <iframe
          title={`Map showing ${shop.name}`}
          src={map}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="aspect-[4/3] w-full rounded-[var(--radius-panel)] border border-line"
        />
      </div>
    </section>
  )
}
