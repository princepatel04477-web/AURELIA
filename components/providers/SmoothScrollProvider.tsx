'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePathname } from 'next/navigation';
import { useReducedMotion } from '@/lib/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);
// Phones resize the viewport whenever the URL bar slides; don't re-measure every trigger for that.
ScrollTrigger.config({ ignoreMobileResize: true });

type SmoothScrollContextValue = {
  lenis: Lenis | null;
};

const SmoothScrollContext = createContext<SmoothScrollContextValue>({ lenis: null });

export function useSmoothScroll(): SmoothScrollContextValue {
  return useContext(SmoothScrollContext);
}

/**
 * Lenis ↔ GSAP bridge.
 *
 * - `lenis.on('scroll', ScrollTrigger.update)` keeps every pinned section honest.
 * - GSAP's ticker drives `lenis.raf`, so there is exactly one animation loop.
 * - Reduced motion gets native scrolling: Lenis is never constructed.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (reducedMotion) {
      ScrollTrigger.refresh();
      return;
    }

    // Touch devices (phones, tablets) and low-end hardware perform significantly better
    // with native browser scrolling on the GPU compositor thread, eliminating touch drag
    // latency and wheel calculation overhead completely.
    const isTouchOrCoarse =
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches ||
        'ontouchstart' in window ||
        (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0));

    const isLowEnd =
      typeof navigator !== 'undefined' &&
      (((navigator.hardwareConcurrency ?? 8) <= 4) ||
        (((navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8) <= 4) ||
        /android|iphone|ipad|ipod|mobile|tablet/i.test(navigator.userAgent));

    if (isTouchOrCoarse || isLowEnd) {
      ScrollTrigger.refresh();
      return;
    }

    // High-spec desktop: snappy, luxurious inertial wheel response
    const instance = new Lenis({
      duration: 0.9,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false,
      touchMultiplier: 1.0,
      wheelMultiplier: 1.0,
      anchors: true,
    });

    lenisRef.current = instance;
    setLenis(instance);

    instance.on('scroll', ScrollTrigger.update);

    const raf = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(raf);
    // Enable GSAP lag smoothing with 500ms threshold and 33ms target:
    // Prevents jerky skips and stalls when frame drops occur.
    gsap.ticker.lagSmoothing(500, 33);

    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(raf);
      instance.off('scroll', ScrollTrigger.update);
      instance.destroy();
      lenisRef.current = null;
      setLenis(null);
    };
  }, [reducedMotion]);

  // Handle route change and in-page hash targets cleanly.
  useEffect(() => {
    const hash = typeof window !== 'undefined' ? window.location.hash.slice(1) : '';
    if (hash) {
      // The home film takes its full height only once the device tier is known.
      // Jumping sooner measures the page short and lands inside the hero.
      let tries = 0;
      let settle = 0;
      const timer = window.setInterval(() => {
        tries += 1;
        if (pathname === '/' && !document.getElementById('film') && tries < 20) return;
        window.clearInterval(timer);
        settle = window.setTimeout(() => {
          const el = document.getElementById(hash);
          if (!el) return;
          ScrollTrigger.refresh();
          if (lenisRef.current) {
            lenisRef.current.resize();
            lenisRef.current.scrollTo(el, { offset: -30, immediate: true, force: true });
          } else {
            el.scrollIntoView();
          }
        }, 400);
      }, 100);
      return () => {
        window.clearInterval(timer);
        window.clearTimeout(settle);
      };
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
    ScrollTrigger.refresh();
  }, [pathname]);

  return <SmoothScrollContext.Provider value={{ lenis }}>{children}</SmoothScrollContext.Provider>;
}
