import { shop } from '../data/shop'

// This one really is a sequence, so the steps are numbered.
const steps = [
  {
    title: 'Pick from the menu',
    body: 'Add drinks and food, then choose pickup, dine-in or delivery. No account needed.',
  },
  {
    title: 'We get it ready',
    body: 'You get an order code right away. Use it with your mobile number to see when your order is being made.',
  },
  {
    title: 'Collect or receive it',
    body: shop.deliveryNote,
  },
]

export function HowItWorks() {
  return (
    <section id="how" className="bg-mist">
      <div className="wrap py-16 md:py-24">
        <h2 className="heading max-w-lg text-4xl md:text-5xl">How ordering works</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t-2 border-ink pt-5">
              <span className="font-display text-4xl font-extrabold text-leaf">{i + 1}</span>
              <h3 className="mt-3 font-display text-xl font-semibold">{s.title}</h3>
              <p className="mt-2 text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
