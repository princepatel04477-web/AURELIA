'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

/** True once the light half of the home page has reached the header. */
export function usePastHero(edge: 'header' | 'fold' = 'header'): boolean {
  const pathname = usePathname();
  const [past, setPast] = useState(false);

  useEffect(() => {
    const check = () => {
      const node = document.getElementById('after-film');
      const y = edge === 'fold' ? window.innerHeight : 72;
      // Inner pages replay the dark film partway down; the chrome turns dark over it.
      const dark = document.getElementById('film')?.getBoundingClientRect();
      const overFilm = Boolean(dark && dark.top < y && dark.bottom > y);
      setPast(Boolean(node && node.getBoundingClientRect().top <= y) && !overFilm);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [pathname, edge]);

  return past;
}

/** True while the dark film covers the bottom of the screen. */
export function useOverFilm(): boolean {
  const pathname = usePathname();
  const [over, setOver] = useState(false);

  useEffect(() => {
    const check = () => {
      const film = document.getElementById('film')?.getBoundingClientRect();
      setOver(Boolean(film && film.top < window.innerHeight && film.bottom >= window.innerHeight));
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [pathname]);

  return over;
}
