import { request } from './supabase'

export type Category = 'coffee' | 'non-coffee' | 'bakery' | 'meals' | 'desserts'

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'coffee', label: 'Coffee' },
  { id: 'non-coffee', label: 'Not coffee' },
  { id: 'bakery', label: 'Bakery' },
  { id: 'meals', label: 'All-day meals' },
  { id: 'desserts', label: 'Desserts' },
]

export interface MenuItem {
  id: string
  name: string
  description: string
  category: Category
  price: number
  image_url: string | null
  available: boolean
  featured: boolean
  sort_order: number
}

// Our own photos ship with the site; everything else is a real photo hosted on Unsplash.
const local = import.meta.glob<string>('../assets/images/menu-*-640.webp', { eager: true, import: 'default' })
const localLarge = import.meta.glob<string>('../assets/images/menu-*-1280.webp', { eager: true, import: 'default' })

export function itemImage(item: Pick<MenuItem, 'image_url'>, size: 'small' | 'large' = 'small') {
  const url = item.image_url
  if (!url) return null
  if (url.startsWith('local:')) {
    const key = url.slice(6)
    const set = size === 'large' ? localLarge : local
    return set[`../assets/images/menu-${key}-${size === 'large' ? 1280 : 640}.webp`] ?? null
  }
  const width = size === 'large' ? 900 : 360
  return `${url}?auto=format&fit=crop&w=${width}&h=${width}&q=70`
}

export async function fetchMenu(token?: string) {
  const rows = await request<MenuItem[]>(
    '/rest/v1/coffee_menu_items?select=*&order=sort_order.asc,name.asc',
    { method: 'GET' },
    token,
  )
  return rows.map((row) => ({ ...row, price: Number(row.price) }))
}
