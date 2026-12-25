'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { gsap } from 'gsap';

/** Fired once the loader starts to lift, so the page can make its entrance. */
export const LOADED_EVENT = 'site:loaded';

/**
 * The opening of the house: the mark is drawn up, the name writes itself across,
 * a gold line fills, and the curtain lifts. Shown once per full page load.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const isAdmin = usePathname().startsWith('/admin');
  const [done, setDone] = useState(false);

  useEffect(() => {
    const node = root.current;
    const finish = () => {
      document.documentElement.dataset.loaded = 'true';
      window.dispatchEvent(new Event(LOADED_EVENT));
    };
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      setDone(true);
      return;
    }

    // From here on the script owns the curtain; the CSS failsafe is not needed.
    node.style.animation = 'none';
    document.documentElement.style.overflow = 'hidden';
    const release = () => {
      document.documentElement.style.overflow = '';
    };
    let failsafe = 0;

    const ctx = gsap.context(() => {
      const exit = gsap
        .timeline({ paused: true, onComplete: () => setDone(true) })
        .to('.pl-content', { yPercent: -30, opacity: 0, duration: 0.5, ease: 'power2.in' })
        .add(() => {
          release();
          finish();
        })
        .to(node, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: 'expo.inOut' });
      // A slow or busy device draws few frames; never keep anyone waiting on the curtain.
      failsafe = window.setTimeout(() => exit.progress(1), 4500);

      gsap
        .timeline({ onComplete: () => void exit.play() })
        .fromTo('.pl-mark', { clipPath: 'inset(100% 0% 0% 0%)', scale: 0.82 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1, ease: 'power3.out' })
        .fromTo('.pl-shine', { xPercent: -120 }, { xPercent: 120, duration: 0.8, ease: 'power2.inOut' }, 0.55)
        .fromTo('.pl-word', { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power3.inOut' }, 0.6)
        .fromTo('.pl-line', { scaleX: 0 }, { scaleX: 1, duration: 1.5, ease: 'power2.inOut' }, 0);
    }, node);

    return () => {
      window.clearTimeout(failsafe);
      release();
      ctx.revert();
    };
  }, []);

  if (done || isAdmin) return null;

  return (
    <div ref={root} aria-hidden className="preloader theme-plum fixed inset-0 z-[100] flex items-center justify-center bg-bg">
      <div className="pl-content flex flex-col items-center">
        <div className="pl-mark relative w-28 sm:w-36">
          <span className="brand-mark block w-full text-gold-bright" />
          {/* A glint that crosses the mark, clipped to its shape. */}
          <span className="pl-mask absolute inset-0 overflow-hidden">
            <span className="pl-shine absolute inset-0 -translate-x-[120%] bg-[linear-gradient(105deg,transparent_35%,#fff_50%,transparent_65%)]" />
          </span>
        </div>
        <span className="pl-word brand-wordmark mt-7 w-56 text-ivory sm:w-72" />
        <span className="mt-8 block h-px w-40 overflow-hidden bg-line">
          <span className="pl-line block h-full origin-left bg-gold-bright" />
        </span>
      </div>
    </div>
  );
}
