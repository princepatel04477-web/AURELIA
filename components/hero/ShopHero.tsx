'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { isSoftwareGPU } from '@/components/three/quality';
import { BrandLoader } from '@/components/chrome/BrandLoader';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useViewportTier, useWebGL2Support } from '@/components/three/useViewportTier';
import { SafeWebGLBoundary } from '@/components/three/SafeWebGLBoundary';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { formatINR, priceLabel, type CollectionPiece } from '@/lib/collections';
import type { HeroModel } from './ShopHeroScene';

const ShopHeroScene = dynamic(() => import('./ShopHeroScene'), { ssr: false });

type Item = { model: HeroModel; name: string; detail: string; price: string; href: string };

const HALO: Item = { model: 'halo', name: 'The Conception Halo', detail: 'Diamond halo on a twisted band, 18k yellow gold', price: formatINR(1285000), href: '/shop#configure' };

/** The catalogue pieces that have a 3D model here. */
const MODELLED: [HeroModel, string][] = [
  ['solitaire', 'aurelia-solitaire'],
  ['bracelet', 'line-tennis-bracelet'],
  ['hoops', 'sculpted-hoops'],
];

/** A piece removed or hidden in the admin panel leaves the window too. */
function heroItems(pieces: CollectionPiece[]): Item[] {
  return [
    HALO,
    ...MODELLED.flatMap(([model, slug]) => {
      const p = pieces.find((entry) => entry.slug === slug);
      if (!p) return [];
      const carat = p.caratWeight ? `, ${p.caratWeight} ct` : '';
      const stone = p.caratWeight ? p.stone : 'Hammered gold, no stone';
      return [{ model, name: p.name, detail: `${stone}, ${p.metal}${carat}`, price: priceLabel(p), href: `/collections/${p.slug}` }];
    }),
  ];
}

/** The shop's front window: a piece to turn in your hand, with its price beside it. */
export default function ShopHero({ pieces }: { pieces: CollectionPiece[] }) {
  const items = heroItems(pieces);
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const webgl = useWebGL2Support();
  const tier = useViewportTier();
  const still = useReducedMotion();
  const item = items[index] ?? HALO;

  useEffect(() => {
    const node = stage.current;
    if (!node) return undefined;
    const seen = new IntersectionObserver(([entry]) => setActive(Boolean(entry?.isIntersecting)));
    seen.observe(node);
    return () => seen.disconnect();
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  // Quality steps down while frames are slow. Past the last step the 3D is
  // dropped and the still of the piece stays: smooth beats spinning at 10 fps.
  const [level, setLevel] = useState(0);
  const onSlow = useCallback((fps: number) => setLevel((now) => (now < 2 ? now + 1 : fps < 22 ? 3 : now)), []);
  const canRender = webgl.ready && webgl.supported && tier.ready && level < 3 && !isSoftwareGPU();
  useEffect(() => {
    if (level === 3) setReady(false);
  }, [level]);

  return (
    <section aria-labelledby="hero-title" className="theme-plum relative z-10 overflow-hidden lining-nums">
      <div className="frame grid min-h-[100svh] content-center items-center gap-x-10 gap-y-6 pb-10 pt-20 sm:pt-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[1fr_auto]">
        <div className="order-2 lg:order-1">
          <h1 id="hero-title" className="font-display text-[clamp(2.6rem,5.4vw,5.2rem)] font-[400] leading-[0.98] text-ivory">
            Diamonds cut in Surat.
          </h1>
          <div data-hero aria-live="polite" className="mt-6 border-t border-line pt-6">
            <p className="font-display text-[1.8rem] leading-tight text-gold-bright">{item.name}</p>
            <p className="mt-2 max-w-sm text-[0.95rem] text-muted">{item.detail}</p>
            <p className="mt-3 font-display text-[2rem] lining-nums tabular-nums text-ivory">{item.price}</p>
          </div>
          <div data-hero className="mt-6 flex flex-wrap gap-3">
            <Link href={item.href} className="btn-solid">View this piece</Link>
            <Link href="/shop" className="btn-line">Shop all</Link>
          </div>
        </div>

        {/* The vitrine: an arched window with the piece inside it. */}
        <div
          ref={stage}
          className="relative order-1 h-[46svh] min-h-[18rem] w-full overflow-hidden rounded-b-3xl rounded-t-[999px] border border-line bg-[radial-gradient(70%_60%_at_50%_42%,#6a3543,#2b1219_70%,#1c0b10)] lg:order-2 lg:h-[72svh]"
        >
          {/* A still of the piece, shown at once; the 3D model fades in over it. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/shop/hero-${item.model}.webp`}
            alt={item.name}
            fetchPriority="high"
            className={`pointer-events-none absolute left-1/2 top-0 h-full w-auto max-w-none -translate-x-1/2 transition-opacity duration-700 ${ready ? 'opacity-0' : 'opacity-100'}`}
          />
          {canRender ? (
            <SafeWebGLBoundary fallback={null}>
              <div className={`absolute inset-0 cursor-grab transition-opacity duration-1000 active:cursor-grabbing ${ready ? 'opacity-100' : 'opacity-0'}`}>
                <ShopHeroScene model={item.model} isMobile={tier.isLite} active={active} still={still} onReady={onReady} level={level} onSlow={onSlow} />
              </div>
            </SafeWebGLBoundary>
          ) : null}
          {/* The still is on show already, so the loader stays small, at the foot. */}
          {canRender && !ready ? (
            <BrandLoader name={false} className="absolute inset-x-0 bottom-4 scale-75" />
          ) : canRender ? (
            <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-[0.75rem] text-muted">Drag to turn</p>
          ) : null}
        </div>

        <ul data-hero className="no-scrollbar order-3 -mx-5 flex gap-3 overflow-x-auto px-5 lg:col-span-2 lg:mx-0 lg:grid lg:grid-cols-4 lg:px-0">
          {items.map((option, i) => (
            <li key={option.model} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-pressed={i === index}
                className={`flex min-h-14 w-full items-baseline justify-between gap-4 whitespace-nowrap border-t-2 pt-3 text-left transition-colors ${
                  i === index ? 'border-gold text-ivory' : 'border-line text-muted hover:text-ivory'
                }`}
              >
                <span className="font-display text-[1.15rem]">{option.name}</span>
                <span className="text-[0.8rem] tabular-nums">{option.price}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
