import type { TeamMember } from '../context/AuthProvider'
import type { MenuItem } from './menu'
import { request, teamAction } from './supabase'

export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'completed' | 'cancelled'

export interface Order {
  id: string
  order_code: string
  customer_name: string
  customer_phone: string
  fulfillment_type: 'pickup' | 'dine-in' | 'delivery'
  delivery_address: string | null
  notes: string | null
  items: { id: string; name: string; quantity: number; unit_price: number }[]
  total: number
  status: OrderStatus
  created_at: string
  updated_at: string
}

export async function fetchOrders(token: string, sinceDays = 7) {
  const since = new Date(Date.now() - sinceDays * 86400000).toISOString()
  const rows = await request<Order[]>(
    `/rest/v1/coffee_orders?select=*&created_at=gte.${encodeURIComponent(since)}&order=created_at.desc&limit=1000`,
    { method: 'GET' },
    token,
  )
  return rows.map((o) => ({ ...o, total: Number(o.total) }))
}

export async function setOrderStatus(token: string, id: string, status: OrderStatus) {
  await request(
    `/rest/v1/coffee_orders?id=eq.${encodeURIComponent(id)}`,
    { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ status }) },
    token,
  )
}

export async function updateMenuItem(token: string, id: string, patch: Partial<MenuItem>) {
  await request(
    `/rest/v1/coffee_menu_items?id=eq.${encodeURIComponent(id)}`,
    { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(patch) },
    token,
  )
}

export async function addMenuItem(token: string, item: Omit<MenuItem, 'featured' | 'sort_order'> & { sort_order?: number }) {
  await request(
    '/rest/v1/coffee_menu_items',
    { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(item) },
    token,
  )
}

export async function deleteMenuItem(token: string, id: string) {
  await request(`/rest/v1/coffee_menu_items?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }, token)
}

export async function fetchTeam(token: string) {
  return request<TeamMember[]>('/rest/v1/coffee_staff?select=*&order=role.asc,full_name.asc', { method: 'GET' }, token)
}

export async function setStaffActive(token: string, userId: string, active: boolean) {
  await request(
    `/rest/v1/coffee_staff?user_id=eq.${encodeURIComponent(userId)}`,
    { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ active }) },
    token,
  )
}

export const createStaff = (token: string, input: { email: string; full_name: string; password: string }) =>
  teamAction({ action: 'create-staff', ...input }, token)

export const resetStaffPassword = (token: string, userId: string, password: string) =>
  teamAction({ action: 'reset-staff-password', user_id: userId, password }, token)

export const setupOwner = (input: { email: string; full_name: string; password: string }) =>
  teamAction({ action: 'setup-owner', ...input })
