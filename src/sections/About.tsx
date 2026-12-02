import barista from '../assets/images/about-barista-1280.webp'
import baristaSmall from '../assets/images/about-barista-640.webp'
import counter from '../assets/images/gallery-counter-640.webp'

export function About() {
  return (
    <section className="wrap grid items-center gap-10 py-16 md:grid-cols-2 md:gap-16 md:py-24">
      <div className="grid grid-cols-[2fr_1fr] gap-3">
        <img
          src={barista}
          srcSet={`${baristaSmall} 640w, ${barista} 1280w`}
          sizes="(min-width: 768px) 33vw, 66vw"
          alt="Our barista pouring milk into a latte"
          loading="lazy"
          className="aspect-[3/4] w-full rounded-[var(--radius-photo)] object-cover"
        />
        <img
          src={counter}
          alt="The coffee counter"
          loading="lazy"
          className="mt-16 aspect-[3/4] w-full rounded-[var(--radius-photo)] object-cover"
        />
      </div>
      <div className="max-w-[36rem]">
        <h2 className="heading text-4xl md:text-5xl">Made here, every day</h2>
        <p className="mt-5 text-lg text-ink-soft">
          We started as a coffee bar and kept getting asked for something to eat. Now the oven goes on at six for
          croissants and pandesal, and the kitchen cooks rice plates and pasta until closing.
        </p>
        <p className="mt-4 text-ink-soft">
          Our beans come from Bukidnon and are roasted in small batches. The chocolate in the mocha and the hot tablea
          is real Bohol cacao. Most of our team has been with us since the first week.
        </p>
      </div>
    </section>
  )
}
