import { Logo } from '../components/Logo'
import { openStatus, shop } from '../data/shop'

export function Footer({ onTeam }: { onTeam: () => void }) {
  return (
    <footer className="bg-ink text-white/75">
      <div className="wrap flex flex-col gap-8 py-12 md:flex-row md:items-end md:justify-between">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-sm">
            {shop.address}. {openStatus().hours}.
          </p>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <a href="#menu" className="hover:text-white">
            Menu
          </a>
          <a href="#visit" className="hover:text-white">
            Visit us
          </a>
          {shop.facebook && (
            <a href={shop.facebook} className="hover:text-white" target="_blank" rel="noreferrer">
              Facebook
            </a>
          )}
          {shop.instagram && (
            <a href={shop.instagram} className="hover:text-white" target="_blank" rel="noreferrer">
              Instagram
            </a>
          )}
          <button onClick={onTeam} className="hover:text-white">
            Team login
          </button>
        </div>
      </div>
      <div className="wrap border-t border-white/10 py-5 text-xs text-white/50">
        &copy; {new Date().getFullYear()} {shop.name}. Some food photos from Unsplash.
      </div>
    </footer>
  )
}
