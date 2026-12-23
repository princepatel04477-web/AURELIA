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
      setPast(Boolean(node && node.getBoundingClientRect().top <= (edge === 'fold' ? window.innerHeight : 72)));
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
