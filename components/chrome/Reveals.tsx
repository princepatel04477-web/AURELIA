'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { LOADED_EVENT } from '@/components/chrome/Preloader';

gsap.registerPlugin(ScrollTrigger, SplitText);

/** Elements that belong to the film or the admin desk animate themselves, or not at all. */
const pick = (selector: string) =>
  gsap.utils.toArray<HTMLElement>(selector).filter((el) => !el.closest('#film, [data-no-reveal]'));

/**
 * One place for the site's motion, so pages only mark what they want:
 * - `h1` and `.shop-title` rise line by line out of a mask,
 * - `.rise` fades up, siblings one after another,
 * - `[data-wipe]` pictures open from the bottom while settling,
 * - `[data-hero]` items arrive in turn once the loader lifts.
 */
export function Reveals() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let ctx: gsap.Context | undefined;
    let timer = 0;

    const run = () => {
      ctx = gsap.context(() => {
        for (const heading of pick('main h1, main .shop-title')) {
          SplitText.create(heading, {
            type: 'lines',
            mask: 'lines',
            linesClass: 'split-line',
            autoSplit: true,
            onSplit: (split) =>
              gsap.from(split.lines, {
                yPercent: 110,
                duration: 1.1,
                stagger: 0.12,
                ease: 'expo.out',
                scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
              }),
          });
        }

        for (const el of pick('.rise')) {
          // Neighbours in a row arrive one after another.
          const place = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
          gsap.from(el, {
            opacity: 0,
            y: 48,
            duration: 1,
            delay: Math.min(place, 4) * 0.1,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 92%', once: true },
          });
        }

        for (const frame of pick('[data-wipe]')) {
          const picture = frame.querySelector('img');
          const tl = gsap.timeline({ scrollTrigger: { trigger: frame, start: 'top 80%', once: true } });
          tl.from(frame, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' });
          if (picture) tl.from(picture, { scale: 1.3, duration: 1.8, ease: 'power3.out' }, 0);
        }

        const hero = pick('[data-hero]');
        if (hero.length) gsap.from(hero, { opacity: 0, y: 28, duration: 0.9, stagger: 0.09, delay: 0.25, ease: 'power3.out' });
      });
      // The film takes its height late; measure again once the page has settled.
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 900);
    };

    // After the loader on a first visit; a frame later on navigation, once the old page's triggers are gone.
    let frame = 0;
    const start = () => {
      frame = requestAnimationFrame(() => void document.fonts.ready.then(run));
    };
    if (document.documentElement.dataset.loaded) start();
    else window.addEventListener(LOADED_EVENT, start, { once: true });

    return () => {
      window.removeEventListener(LOADED_EVENT, start);
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      ctx?.revert();
    };
  }, [pathname]);

  return null;
}
