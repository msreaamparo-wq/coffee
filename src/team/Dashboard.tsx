import { useCallback, useEffect, useState } from 'react'
import { BarChart3, ClipboardList, ExternalLink, LogOut, UtensilsCrossed, Users } from 'lucide-react'
import { Logo } from '../components/Logo'
import { useAuth } from '../context/AuthProvider'
import { cx } from '../lib/format'
import { fetchMenu, type MenuItem } from '../lib/menu'
import { fetchOrders, type Order } from '../lib/team'
import { MenuManager } from './MenuManager'
import { OrdersBoard } from './OrdersBoard'
import { Overview } from './Overview'
import { TeamManager } from './TeamManager'

type Tab = 'orders' | 'menu' | 'overview' | 'team'

export function Dashboard({ onWebsite }: { onWebsite: () => void }) {
  const { session, member, signOut } = useAuth()
  const isOwner = member?.role === 'owner'
  const [tab, setTab] = useState<Tab>(isOwner ? 'overview' : 'orders')
  const [orders, setOrders] = useState<Order[]>([])
  const [menu, setMenu] = useState<MenuItem[]>([])
  const [error, setError] = useState('')
  const [lastSync, setLastSync] = useState<Date | null>(null)

  const token = session?.access_token ?? ''

  const loadOrders = useCallback(async () => {
    if (!token) return
    try {
      setOrders(await fetchOrders(token, isOwner ? 30 : 2))
      setLastSync(new Date())
      setError('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load orders.')
    }
  }, [token, isOwner])

  const loadMenu = useCallback(async () => {
    try {
      setMenu(await fetchMenu(token))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load the menu.')
    }
  }, [token])

  useEffect(() => {
    void loadOrders()
    void loadMenu()
    // New orders show up within 10 seconds without refreshing the page.
    const id = window.setInterval(() => document.visibilityState === 'visible' && void loadOrders(), 10000)
    return () => window.clearInterval(id)
  }, [loadOrders, loadMenu])

  const pendingCount = orders.filter((o) => o.status === 'pending').length

  useEffect(() => {
    document.title = pendingCount > 0 ? `(${pendingCount}) New orders | Rea's` : "Dashboard | Rea's"
  }, [pendingCount])

  const tabs: { id: Tab; label: string; icon: typeof ClipboardList; ownerOnly?: boolean; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: BarChart3, ownerOnly: true },
    { id: 'orders', label: 'Orders', icon: ClipboardList, badge: pendingCount },
    { id: 'menu', label: 'Menu', icon: UtensilsCrossed },
    { id: 'team', label: 'Team', icon: Users, ownerOnly: true },
  ]
  const visibleTabs = tabs.filter((t) => !t.ownerOnly || isOwner)

  if (!member || !session) return null

  return (
    <div className="min-h-dvh bg-mist md:grid md:grid-cols-[232px_1fr]">
      <aside className="sticky top-0 z-30 border-b border-line bg-white md:h-dvh md:border-r md:border-b-0">
        <div className="flex items-center justify-between px-4 py-3 md:block md:px-5 md:py-6">
          <Logo />
          <div className="flex items-center gap-1 md:hidden">
            <button onClick={onWebsite} className="grid size-9 place-items-center rounded-full hover:bg-mist" aria-label="Open the website">
              <ExternalLink size={17} />
            </button>
            <button onClick={() => void signOut()} className="grid size-9 place-items-center rounded-full hover:bg-mist" aria-label="Log out">
              <LogOut size={17} />
            </button>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-2 md:flex-col md:px-3 md:pb-0" aria-label="Dashboard">
          {visibleTabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? 'page' : undefined}
              className={cx(
                'flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium',
                tab === t.id ? 'bg-ink text-white' : 'text-ink-soft hover:bg-mist hover:text-ink',
              )}
            >
              <t.icon size={17} />
              {t.label}
              {!!t.badge && (
                <span className="ml-auto grid min-w-5 place-items-center rounded-full bg-calamansi px-1.5 text-xs font-bold text-ink">
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="absolute inset-x-0 bottom-0 hidden border-t border-line p-4 md:block">
          <p className="truncate text-sm font-medium">{member.full_name}</p>
          <p className="truncate text-xs text-ink-soft">
            {member.role === 'owner' ? 'Owner' : 'Staff'} &middot; {member.email}
          </p>
          <div className="mt-3 flex gap-2">
            <button onClick={onWebsite} className="btn btn-ghost h-9 flex-1 px-3 text-xs">
              Website
            </button>
            <button onClick={() => void signOut()} className="btn btn-ghost h-9 flex-1 px-3 text-xs">
              Log out
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 px-4 py-6 md:px-8 md:py-8">
        {error && (
          <p role="alert" className="mb-5 rounded-lg bg-chili/10 p-3 text-sm text-chili">
            {error}
          </p>
        )}
        {tab === 'orders' && <OrdersBoard token={token} orders={orders} onChange={loadOrders} lastSync={lastSync} />}
        {tab === 'menu' && <MenuManager token={token} items={menu} isOwner={isOwner} onChange={loadMenu} />}
        {tab === 'overview' && isOwner && <Overview orders={orders} menu={menu} onGo={(t) => setTab(t)} />}
        {tab === 'team' && isOwner && <TeamManager token={token} me={member.user_id} />}
      </main>
    </div>
  )
}
