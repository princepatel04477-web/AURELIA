'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { SplitScreen } from '@/components/chrome/BrandLoader';

/** Fired once the screen starts to open, so the page can make its entrance. */
export const LOADED_EVENT = 'site:loaded';

/** When the screen starts to split, and how long it takes. Mirrors globals.css. */
const HOLD_MS = 1600;
const OPEN_MS = 1000;

/**
 * The opening of the house: the mark glints above, the name below, then the
 * logo fades and the screen parts to reveal the page. Shown once per full load.
 *
 * The motion is plain CSS on purpose: it keeps running while the 3D scene keeps
 * the main thread busy, and the screen opens even if the script never starts.
 */
export function Preloader() {
  const isAdmin = usePathname().startsWith('/admin');
  const [done, setDone] = useState(false);

  useEffect(() => {
    const left = Math.max(0, HOLD_MS - performance.now());
    const enter = window.setTimeout(() => {
      document.documentElement.dataset.loaded = 'true';
      window.dispatchEvent(new Event(LOADED_EVENT));
    }, left);
    const remove = window.setTimeout(() => setDone(true), left + OPEN_MS);
    return () => {
      window.clearTimeout(enter);
      window.clearTimeout(remove);
    };
  }, []);

  if (done || isAdmin) return null;

  return (
    <div aria-hidden className="preloader theme-plum !bg-transparent pointer-events-none fixed inset-0 z-[100]">
      <SplitScreen top="pl-top" bottom="pl-bottom" logo="pl-logo" />
    </div>
  );
}
