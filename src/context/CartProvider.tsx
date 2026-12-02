import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { MenuItem } from '../lib/menu'

export interface CartLine {
  item: MenuItem
  quantity: number
}

interface CartValue {
  lines: CartLine[]
  count: number
  total: number
  open: boolean
  setOpen: (open: boolean) => void
  add: (item: MenuItem) => void
  setQuantity: (id: string, quantity: number) => void
  clear: () => void
  quantityOf: (id: string) => number
}

const CartContext = createContext<CartValue | null>(null)
const KEY = 'reas-cart'

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? '[]') as CartLine[]
    } catch {
      return []
    }
  })
  const [open, setOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(lines))
    } catch {
      /* ignore */
    }
  }, [lines])

  const add = useCallback((item: MenuItem) => {
    setLines((prev) => {
      const found = prev.find((l) => l.item.id === item.id)
      if (found) return prev.map((l) => (l.item.id === item.id ? { ...l, quantity: Math.min(20, l.quantity + 1) } : l))
      return [...prev, { item, quantity: 1 }]
    })
  }, [])

  const setQuantity = useCallback((id: string, quantity: number) => {
    setLines((prev) =>
      quantity <= 0 ? prev.filter((l) => l.item.id !== id) : prev.map((l) => (l.item.id === id ? { ...l, quantity: Math.min(20, quantity) } : l)),
    )
  }, [])

  const clear = useCallback(() => setLines([]), [])
  const quantityOf = useCallback((id: string) => lines.find((l) => l.item.id === id)?.quantity ?? 0, [lines])

  const value = useMemo(() => {
    const count = lines.reduce((sum, l) => sum + l.quantity, 0)
    const total = lines.reduce((sum, l) => sum + l.quantity * l.item.price, 0)
    return { lines, count, total, open, setOpen, add, setQuantity, clear, quantityOf }
  }, [lines, open, add, setQuantity, clear, quantityOf])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart must be used inside CartProvider')
  return value
}
