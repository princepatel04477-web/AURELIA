'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setStageDirection, setStageShot } from '@/components/three/CameraRig';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { SplitScreen } from '@/components/chrome/BrandLoader';

/** The halves' travel; matches COVER_MS. */
const slide = 'transition-transform duration-700 ease-[cubic-bezier(0.76,0,0.24,1)]';

/** Time to cover the old page, and to hold the logo once the new one is in. */
const COVER_MS = 750;
const HOLD_MS = 350;
/** The cover never outstays this, whatever happens to the navigation. */
const LIMIT_MS = 3000;

/**
 * ROUTE TRANSITION.
 *
 * Click → two maroon halves close over the page and the logo appears → the route
 * swaps behind them → the logo fades and they part, gold borders first, to
 * reveal the new page. Reduced motion swaps instantly.
 */
export function PageTransition() {
  const pathname = usePathname();
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const [covered, setCovered] = useState(false);
  const pushTimer = useRef(0);
  const previousPath = useRef(pathname);

  // Intercept internal navigation so the screen is covered *before* the swap.
  useEffect(() => {
    if (reducedMotion) return undefined;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest<HTMLAnchorElement>('a[href]');
      if (!anchor) return;
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return; // in-page anchor

      event.preventDefault();
      setCovered(true);
      window.clearTimeout(pushTimer.current);
      pushTimer.current = window.setTimeout(() => {
        setStageShot(null);
        setStageDirection({ beat: null });
        router.push(`${url.pathname}${url.search}${url.hash}`);
      }, COVER_MS);
    };

    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [reducedMotion, router]);

  // The swap has happened: clear the old scroll state, then uncover.
  useEffect(() => {
    if (previousPath.current === pathname) return undefined;
    previousPath.current = pathname;

    // Every trigger belongs to the page that just left.
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    ScrollTrigger.refresh();
    const uncover = window.setTimeout(() => setCovered(false), HOLD_MS);
    return () => window.clearTimeout(uncover);
  }, [pathname]);

  useEffect(() => {
    if (!covered) return undefined;
    const limit = window.setTimeout(() => setCovered(false), LIMIT_MS);
    return () => window.clearTimeout(limit);
  }, [covered]);

  useEffect(() => () => window.clearTimeout(pushTimer.current), []);

  if (reducedMotion) return null;

  return (
    <div
      aria-hidden
      className={`page-cover theme-plum !bg-transparent fixed inset-0 z-[68] ${
        covered ? 'visible' : 'pointer-events-none invisible [transition:visibility_0s_linear_800ms]'
      }`}
    >
      <SplitScreen
        top={`${slide} ${covered ? 'translate-y-0' : '-translate-y-full'}`}
        bottom={`${slide} ${covered ? 'translate-y-0' : 'translate-y-full'}`}
        logo={`transition-opacity ${covered ? 'opacity-100 delay-[400ms] duration-200' : 'opacity-0 duration-300'}`}
      />
    </div>
  );
}
