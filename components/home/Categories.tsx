import Image from 'next/image';

const art = 'h-[62%] w-[62%] fill-none stroke-current [stroke-width:1.1]';

const TILES = [
  { title: 'Rings', cta: 'Explore', href: '/shop', art: null },
  {
    title: 'Earrings',
    cta: 'Made to order',
    href: '/collections',
    art: (
      <svg viewBox="0 0 120 120" className={art} aria-hidden>
        {[34, 86].map((x) => (
          <g key={x}>
            <path d={`M${x} 16c-9 0-9 18 0 20M${x} 36v14`} />
            <circle cx={x} cy="55" r="5" />
            <path d={`M${x} 62l15 24-15 20-15-20zM${x - 15} 86h30M${x} 62l-6 24 6 20 6-20z`} />
          </g>
        ))}
      </svg>
    ),
  },
  {
    title: 'Pendants',
    cta: 'Made to order',
    href: '/collections',
    art: (
      <svg viewBox="0 0 120 120" className={art} aria-hidden>
        <path d="M14 10c6 34 24 52 46 56M106 10C100 44 82 62 60 66" strokeDasharray="1 3.4" strokeLinecap="round" />
        <circle cx="60" cy="70" r="4" />
        <path d="M44 78h32l9 11-25 25-25-25zM35 89h50M44 78l7 11 9-11 9 11 7-11M51 89l9 25 9-25" />
      </svg>
    ),
  },
  {
    title: 'Bracelets',
    cta: 'Made to order',
    href: '/collections',
    art: (
      <svg viewBox="0 0 120 120" className={art} aria-hidden>
        {Array.from({ length: 26 }, (_, i) => {
          const a = (i / 26) * Math.PI * 2;
          const x = (60 + Math.cos(a) * 46).toFixed(2);
          const y = (60 + Math.sin(a) * 32).toFixed(2);
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r="5" />
              <path d="M0-3L3 0 0 3-3 0z" />
            </g>
          );
        })}
      </svg>
    ),
  },
  { title: 'Create your own', cta: "Let's try", href: '/bespoke', art: <span aria-hidden className="brand-mark w-[64%]" /> },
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
              <span className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-2xl bg-surface text-gold-bright">
                {tile.art ? (
                  <span className="flex h-full w-full items-center justify-center transition-transform duration-700 group-hover:scale-110">
                    {tile.art}
                  </span>
                ) : (
                  <Image
                    src="/shop/halo-yellow-angle.jpg"
                    alt="Twisted halo diamond ring in yellow gold"
                    fill
                    sizes="(min-width:640px) 20vw, 44vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                )}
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
