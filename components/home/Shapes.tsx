'use client';

import { useState } from 'react';
import CircularCarousel from '@/components/reactbits/CircularCarousel/CircularCarousel';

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
];

const STONES = SHAPES.map((s) => ({ src: `/shop/cut-${s.name.toLowerCase()}.webp`, alt: `${s.name} cut diamond` }));

export default function Shapes() {
  const [active, setActive] = useState(0);
  const shape = SHAPES[active] ?? SHAPES[0];

  return (
    <section aria-labelledby="shapes-title" className="theme-plum overflow-hidden bg-[radial-gradient(70%_55%_at_50%_48%,#5a2836,var(--bg))] py-[clamp(4rem,9vw,7rem)] text-center">
      <h2 id="shapes-title" className="shop-title frame">
        Every shape has a <em className="text-gold">personality.</em>
      </h2>
      <p className="rise mt-4 text-[0.9rem] text-muted">Drag the stones, or tap one to bring it forward.</p>
      <div className="rise mt-6 h-[clamp(18rem,42vw,30rem)]">
        <CircularCarousel
          items={STONES}
          preset="orbit"
          intro="assemble"
          autoplay="step"
          interval={3200}
          cardWidth={190}
          aspectRatio={1}
          gap={48}
          depthFade={0}
          cornerRadius={999}
          onChange={setActive}
        />
      </div>
      <div aria-live="polite" className="frame mt-4 min-h-[11rem]">
        <p className="font-display text-[2.4rem] leading-none text-gold-bright">{shape.name}</p>
        <p className="mx-auto mt-3 max-w-sm text-[0.9rem] text-muted">{shape.note}</p>
        <a href="/bespoke" className="btn-line mt-6">Ask for this cut</a>
      </div>
    </section>
  );
}
