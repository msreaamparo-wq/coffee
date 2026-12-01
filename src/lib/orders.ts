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
  // Generate the reference client-side so checkout does not need SELECT access
  // to the private orders table just to receive an order ID.
  const orderId = crypto.randomUUID()
  const response = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ ...order, id: orderId }),
  })

  const result = await response.json().catch(() => null)
  if (!response.ok) {
    const message = result?.message ?? result?.details ?? 'We could not place your order. Please try again.'
    throw new Error(message)
  }

  return orderId
}
