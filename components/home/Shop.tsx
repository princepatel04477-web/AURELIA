import Image from 'next/image';
import { formatINR } from '@/lib/collections';

const METALS = [
  { key: 'yellow', name: '18k Yellow Gold', price: 1285000 },
  { key: 'rose', name: '18k Rose Gold', price: 1285000 },
  { key: 'white', name: '18k White Gold', price: 1303000 },
  { key: 'platinum', name: 'Platinum', price: 1381000 },
] as const;

/** The signature ring in each metal, rendered from the same model the film assembles. */
export default function Shop() {
  return (
    <section id="shop" aria-labelledby="shop-title" className="frame pb-[clamp(4rem,9vw,7rem)] text-center">
      <h2 id="shop-title" className="shop-title rise">
        One ring, <em className="text-gold">four metals.</em>
      </h2>
      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 text-left lg:grid-cols-4">
        {METALS.map((metal) => (
          <li key={metal.key} className="rise">
            <a href="/shop#configure" className="group block">
              <span className="relative block aspect-square overflow-hidden rounded-2xl bg-surface">
                <Image
                  src={`/shop/halo-${metal.key}-angle.jpg`}
                  alt={`The Conception Halo ring in ${metal.name}`}
                  fill
                  sizes="(min-width:1024px) 25vw, 50vw"
                  className="object-cover transition-opacity duration-500 group-hover:opacity-0"
                />
                <Image
                  src={`/shop/halo-${metal.key}-top.jpg`}
                  alt=""
                  fill
                  sizes="(min-width:1024px) 25vw, 50vw"
                  className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />
              </span>
              <span className="mt-4 block font-display text-[1.25rem] leading-tight">The Conception Halo</span>
              <span className="mt-1 block text-[0.8rem] text-muted">{metal.name}</span>
              <span className="mt-2 block text-[0.9rem] font-medium tabular-nums">{formatINR(metal.price)}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
