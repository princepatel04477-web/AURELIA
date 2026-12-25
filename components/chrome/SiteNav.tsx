'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createTimeline, type Timeline } from 'animejs';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { usePastHero } from '@/lib/usePastHero';
import { useReducedMotion } from '@/lib/useReducedMotion';

const ITEMS = [
  { numeral: 'I', label: 'Home', href: '/', note: 'Surat' },
  { numeral: 'II', label: 'Shop', href: '/shop', note: 'All pieces' },
  { numeral: 'III', label: 'Collections', href: '/collections', note: 'The bench' },
  { numeral: 'IV', label: 'Bespoke', href: '/bespoke', note: 'Made to order' },
  { numeral: 'V', label: 'Our Story', href: '/story', note: 'The bench' },
  { numeral: 'VI', label: 'Contact', href: '/contact', note: 'By appointment' },
] as const;

/**
 * Navigation — full-screen editorial menu + persistent luxury chrome bar.
 *
 * Flawlessly handles in-page section jumps with Lenis smooth scrolling,
 * restores page scroll upon closing, and remains fully responsive on all viewport sizes.
 */
export function SiteNav() {
  const pathname = usePathname();
  const reducedMotion = useReducedMotion();
  const past = usePastHero();
  const { lenis } = useSmoothScroll();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<Timeline | null>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const isFirstMount = useRef(true);
  const isNavigating = useRef(false);

  // Smooth scroll handler: solid after small threshold; hidden on downward reading, back on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const y = window.scrollY;
          setScrolled(y > 30);
          if (!isNavigating.current && Math.abs(y - last) > 12) {
            setHidden(y > last && y > 150);
            last = y;
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    document.body.style.overflow = '';
    lenis?.start();
  }, [lenis]);

  // Hold the page still while the menu is open.
  useEffect(() => {
    if (!open) return undefined;

    const { body } = document;
    const previousOverflow = body.style.overflow;
    body.style.overflow = 'hidden';
    lenis?.stop();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
        toggleRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onKey);
    firstLinkRef.current?.focus({ preventScroll: true });

    return () => {
      body.style.overflow = previousOverflow;
      lenis?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [open, lenis, close]);

  // Unified click handler for all nav and header links
  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      // 1. Immediately close menu and restore page interaction
      setOpen(false);
      document.body.style.overflow = '';
      lenis?.start();

      const hashIndex = href.indexOf('#');
      const targetHash = hashIndex !== -1 ? href.slice(hashIndex + 1) : '';
      const targetPath = hashIndex !== -1 ? href.slice(0, hashIndex) || '/' : href;

      // When clicking an in-page section link on the home page:
      if (pathname === '/' && (targetPath === '/' || targetPath === '')) {
        if (targetHash) {
          e.preventDefault();
          isNavigating.current = true;
          setHidden(false);

          window.setTimeout(() => {
            const target = document.getElementById(targetHash);
            if (target) {
              if (lenis) {
                lenis.scrollTo(target, {
                  offset: -30,
                  duration: 1.0,
                  onComplete: () => {
                    isNavigating.current = false;
                  },
                });
              } else {
                target.scrollIntoView({ behavior: 'smooth' });
                window.setTimeout(() => {
                  isNavigating.current = false;
                }, 800);
              }
            } else {
              isNavigating.current = false;
            }
          }, 60);
        } else if (href === '/') {
          // Home / The House: smooth scroll to top
          e.preventDefault();
          isNavigating.current = true;
          setHidden(false);

          window.setTimeout(() => {
            if (lenis) {
              lenis.scrollTo(0, {
                duration: 0.9,
                onComplete: () => {
                  isNavigating.current = false;
                },
              });
            } else {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              window.setTimeout(() => {
                isNavigating.current = false;
              }, 800);
            }
          }, 60);
        }
      }
    },
    [pathname, lenis]
  );

  // Choreography: the panel fades open, the items rise in sequence.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return undefined;

    // Skip running exit animation on initial page mount when menu is closed
    if (isFirstMount.current) {
      isFirstMount.current = false;
      if (!open) return undefined;
    }

    const links = Array.from(panel.querySelectorAll<HTMLElement>('[data-nav-item]'));
    const meta = Array.from(panel.querySelectorAll<HTMLElement>('[data-nav-meta]'));

    timelineRef.current?.revert();

    if (reducedMotion) {
      panel.style.opacity = open ? '1' : '0';
      panel.style.pointerEvents = open ? 'auto' : 'none';
      links.forEach((link) => {
        link.style.opacity = open ? '1' : '0';
        link.style.transform = 'none';
      });
      meta.forEach((node) => {
        node.style.opacity = open ? '1' : '0';
      });
      return undefined;
    }

    const timeline = createTimeline({ defaults: { ease: 'outExpo' } });

    if (open) {
      timeline
        .set(panel, { pointerEvents: 'auto' })
        .add(panel, { opacity: [0, 1], duration: 550 }, 0)
        .add(links, { opacity: [0, 1], translateY: [20, 0], duration: 900, delay: 50 }, 100)
        .add(meta, { opacity: [0, 1], duration: 800, delay: 30 }, 300);
    } else {
      timeline
        .add(links, { opacity: 0, translateY: -10, duration: 300, delay: 20 }, 0)
        .add(meta, { opacity: 0, duration: 240 }, 0)
        .add(panel, { opacity: 0, duration: 450, ease: 'inOutQuart' }, 80)
        .set(panel, { pointerEvents: 'none' });
    }

    timelineRef.current = timeline;

    return () => {
      timeline.revert();
      timelineRef.current = null;
    };
  }, [open, reducedMotion]);

  return (
    <>
      {/* The header bar: menu · wordmark · appointment */}
      <header
        className={`fixed inset-x-0 top-0 z-[65] transition-[transform,background-color,border-color] duration-500 ease-out-expo ${
          hidden && !open ? '-translate-y-full' : 'translate-y-0'
        } ${past && !open ? 'theme-light' : ''} ${
          scrolled && !open
            ? past
              ? 'border-b border-line'
              : 'border-b border-gold/15 bg-[#0A0907]/95 md:bg-[#0A0907]/90 md:backdrop-blur-md'
            : past && !open
              ? 'border-b border-transparent'
              : 'border-b border-transparent bg-gradient-to-b from-[#0A0907]/90 to-transparent'
        }`}
      >
        <div className="frame grid h-16 grid-cols-[1fr_auto_1fr] items-center sm:h-[4.5rem] lg:grid-cols-[auto_1fr_auto] lg:gap-10">
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="group flex min-h-11 cursor-pointer items-center gap-3 justify-self-start outline-none lg:hidden"
          >
            <span aria-hidden className="relative flex h-[11px] w-6 flex-col justify-between">
              <span
                className={`block h-px w-full origin-center bg-gold-bright transition-all duration-400 ease-out-expo ${
                  open ? 'translate-y-[5px] rotate-45' : 'group-hover:w-4'
                }`}
              />
              <span
                className={`block h-px w-full origin-center bg-gold-bright transition-all duration-400 ease-out-expo ${
                  open ? '-translate-y-[5px] -rotate-45' : ''
                }`}
              />
            </span>
            <span className="text-[0.6875rem] font-medium uppercase tracking-[0.28em] text-ivory transition-colors duration-300 group-hover:text-gold-bright">
              {open ? 'Close' : 'Menu'}
            </span>
          </button>

          <Link
            href="/"
            onClick={(e) => handleNavClick(e, '/')}
            aria-label="Conception — home"
            className="flex items-center gap-3 justify-self-center text-ivory lg:justify-self-start"
          >
            <span aria-hidden className="brand-mark w-9 sm:w-11" />
            <span aria-hidden className="brand-wordmark w-[7.5rem] sm:w-[9.5rem]" />
          </Link>

          <nav aria-label="Main" className="hidden justify-center gap-8 lg:flex">
            {ITEMS.slice(1).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                aria-current={pathname === item.href ? 'page' : undefined}
                className="flex min-h-11 items-center border-b border-transparent text-[0.9rem] text-ivory transition-colors hover:text-gold-bright aria-[current=page]:border-gold"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/contact"
            onClick={(e) => handleNavClick(e, '/contact')}
            className="group hidden min-h-11 items-center gap-3 justify-self-end sm:inline-flex"
          >
            <span className="text-[0.6875rem] font-medium uppercase tracking-[0.28em] text-ivory transition-colors duration-300 group-hover:text-gold-bright">
              Book a viewing
            </span>
            <span
              aria-hidden
              className="block h-px w-6 bg-gold transition-[width] duration-500 ease-out-expo group-hover:w-10"
            />
          </Link>
          <span aria-hidden className="sm:hidden" />
        </div>
      </header>

      {/* The full-screen editorial menu panel */}
      <div
        id="site-menu"
        ref={panelRef}
        aria-hidden={!open}
        className="theme-plum fixed inset-0 z-[64] flex flex-col justify-between overflow-y-auto overscroll-contain bg-bg opacity-0"
        style={{ pointerEvents: open ? 'auto' : 'none' }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'radial-gradient(62% 48% at 50% 0%, rgba(201,169,97,0.10), transparent 70%)',
          }}
        />

        <nav
          aria-label="Chapters"
          className="frame relative z-10 flex flex-1 flex-col justify-center gap-1 pb-8 pt-24"
        >
          {ITEMS.map((item, index) => (
            <Link
              key={item.label}
              href={item.href}
              ref={index === 0 ? firstLinkRef : undefined}
              onClick={(e) => handleNavClick(e, item.href)}
              data-nav-item
              className="group flex items-baseline gap-5 border-b border-line/30 py-3.5 opacity-0 transition-colors duration-300 hover:border-gold/50"
            >
              <span className="label w-8 shrink-0 text-muted transition-colors duration-500 ease-out-expo group-hover:text-gold">
                {item.numeral}
              </span>
              <span className="display text-[clamp(1.9rem,5vw,3.8rem)] leading-[1.02] text-ivory transition-colors duration-500 ease-out-expo group-hover:text-gold-bright">
                {item.label}
              </span>
              <span className="label ml-auto hidden self-center text-muted sm:block">
                {item.note}
              </span>
            </Link>
          ))}
        </nav>

        <div
          data-nav-meta
          className="frame relative z-10 flex flex-col gap-4 pb-[calc(var(--letterbox)+2rem)] pt-6 opacity-0 sm:flex-row sm:items-end sm:justify-between"
        >
          <p className="label max-w-xs leading-[1.9] text-muted">
            Concept of Diamond Jewelry · Surat
          </p>
          <p className="label text-muted">By appointment</p>
        </div>
      </div>
    </>
  );
}
