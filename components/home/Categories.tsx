import Image from 'next/image';

/** Each picture is a render of a 3D model: see scripts/render-jewelry.mjs. */
const TILES = [
  { title: 'Rings', cta: 'Explore', href: '/shop', image: '/shop/halo-yellow-angle.jpg', alt: 'Twisted halo diamond ring in yellow gold' },
  { title: 'Earrings', cta: 'Made to order', href: '/collections', image: '/shop/tile-earrings.webp', alt: 'Diamond halo drop earrings in yellow gold' },
  { title: 'Pendants', cta: 'Made to order', href: '/collections', image: '/shop/tile-pendant.webp', alt: 'Oval diamond halo pendant on a gold chain' },
  { title: 'Bracelets', cta: 'Made to order', href: '/collections', image: '/shop/tile-bracelet.webp', alt: 'Diamond line bracelet in yellow gold' },
  { title: 'Create your own', cta: "Let's try", href: '/bespoke', image: '/shop/tile-create.webp', alt: 'Loose diamonds waiting to be set' },
];

export default function Categories() {
  return (
    <section aria-labelledby="categories-title" className="frame py-[clamp(4rem,9vw,7rem)] text-center">
      <h2 id="categories-title" className="shop-title rise">
        Find something worth <em className="text-gold">celebrating.</em>
      </h2>
      <p className="mx-auto mt-4 max-w-md text-[0.95rem] text-muted">
        From the ring you never take off to the pieces you save for one evening.
      </p>
      <ul className="no-scrollbar -mx-5 mt-10 flex snap-x gap-4 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0">
        {TILES.map((tile) => (
          <li key={tile.title} className="rise w-[44vw] shrink-0 snap-start sm:w-auto">
            <a href={tile.href} className="group block">
              <span className="relative block aspect-[3/4] overflow-hidden rounded-2xl bg-surface">
                <Image
                  src={tile.image}
                  alt={tile.alt}
                  fill
                  sizes="(min-width:640px) 20vw, 44vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </span>
              <span className="mt-4 block font-display text-[1.35rem] leading-tight">{tile.title}</span>
              <span className="mt-1 block text-[0.625rem] uppercase tracking-[0.2em] text-muted group-hover:text-gold">
                {tile.cta} →
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
