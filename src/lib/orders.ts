import type { Drink } from '../types'

const SUPABASE_URL = 'https://edidurmeizrdysihvhdl.supabase.co'
const SUPABASE_KEY = 'sb_publishable_hmnDpc2lKJvH4GiUX8ljXg_kxn4W80q'

export interface CartLine {
  drink: Drink
  quantity: number
}

export interface GuestOrder {
  customer_name: string
  customer_phone: string
  fulfillment_type: 'pickup' | 'delivery'
  delivery_address: string | null
  notes: string | null
  items: { product_id: string; name: string; quantity: number; unit_price: number }[]
  total: number
}

export async function submitGuestOrder(order: GuestOrder): Promise<string> {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify(order),
  })

  const result = await response.json().catch(() => null)
  if (!response.ok) {
    const message = result?.message ?? result?.details ?? 'We could not place your order. Please try again.'
    throw new Error(message)
  }

  return Array.isArray(result) && result[0]?.id ? result[0].id : 'submitted'
}
