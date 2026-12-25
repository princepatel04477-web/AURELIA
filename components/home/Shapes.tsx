'use client';

import Image from 'next/image';
import { useState } from 'react';

/** Stones are ray-traced by `scripts/render-cuts.py`. */
const SHAPES = [
  { name: 'Round', note: 'The most light for its weight. Never out of place.' },
  { name: 'Oval', note: 'A round that lengthens the finger.' },
  { name: 'Cushion', note: 'Soft corners, deep fire, an old-world feel.' },
  { name: 'Emerald', note: 'Long step facets. Quiet flashes, nothing hidden.' },
  { name: 'Princess', note: 'A square with sharp corners and a lot of sparkle.' },
  { name: 'Pear', note: 'One rounded end that tapers to a point, like a drop of light.' },
  { name: 'Marquise', note: 'Two points and a long body. Looks larger than it weighs.' },
  { name: 'Heart', note: 'The one that says it out loud.' },
] as const;

export default function Shapes() {
  const [active, setActive] = useState(0);
  const shape = SHAPES[active];

  return (
    <section aria-labelledby="shapes-title" className="bg-surface py-[clamp(4rem,9vw,7rem)] text-center">
      <p className="text-[0.625rem] uppercase tracking-[0.28em] text-muted">Find the cut that speaks to yours</p>
      <h2 id="shapes-title" className="shop-title rise frame mt-4">
        Every shape has a <em className="text-gold">personality.</em>
      </h2>
      <div className="no-scrollbar mt-6 flex overflow-x-auto px-5 py-7">
        <div className="mx-auto flex items-center gap-3 sm:gap-6">
          {SHAPES.map((s, i) => (
            <button
              key={s.name}
              type="button"
              onClick={() => setActive(i)}
              aria-pressed={i === active}
              aria-label={s.name}
              className={`relative h-20 w-20 shrink-0 transition-all duration-500 sm:h-28 sm:w-28 ${
                i === active ? 'scale-[1.3]' : 'opacity-75 hover:opacity-100'
              }`}
            >
              <Image
                src={`/shop/cut-${s.name.toLowerCase()}.webp`}
                alt=""
                fill
                sizes="(min-width: 640px) 150px, 104px"
                className="object-contain drop-shadow-[0_6px_10px_rgba(37,18,23,0.18)]"
              />
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite" className="frame mt-6">
        <p className="font-display text-[1.8rem]">{shape.name}</p>
        <p className="mx-auto mt-2 max-w-sm text-[0.9rem] text-muted">{shape.note}</p>
        <a href="/bespoke" className="btn-line mt-6">Ask for this cut</a>
      </div>
    </section>
  );
}
