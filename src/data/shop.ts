// Edit these to match the real shop. Leave phone empty to hide the call button.
export const shop = {
  name: "Rea's Coffee & Kitchen",
  city: 'Cebu City',
  address: 'Cebu City, Philippines',
  mapQuery: 'Cebu City, Philippines',
  phone: '',
  email: 'hello@rea.example',
  facebook: '',
  instagram: '',
  // 24-hour clock, Asia/Manila. Same hours every day.
  opens: 8,
  closes: 22,
  deliveryNote: 'Delivery within 5 km. Payment is cash or GCash when you receive your order.',
}

export function openStatus(now = new Date()) {
  const hour = Number(
    new Intl.DateTimeFormat('en-PH', { hour: 'numeric', hour12: false, timeZone: 'Asia/Manila' }).format(now),
  )
  const fmt = (h: number) => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? 'AM' : 'PM'}`
  const open = hour >= shop.opens && hour < shop.closes
  return {
    open,
    label: open ? `Open now until ${fmt(shop.closes)}` : `Closed now. Opens at ${fmt(shop.opens)}`,
    hours: `${fmt(shop.opens)} to ${fmt(shop.closes)}, every day`,
  }
}
