'use client';

import { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { FilmScene } from './FilmScene';
import { film } from './filmStore';

type FilmCanvasProps = {
  isMobile: boolean;
  isLite?: boolean;
  reducedMotion: boolean;
};

/** Pixel-ratio ranges: responsive and capped to prevent GPU thrashing on budget hardware */
const DPR_RANGE = {
  lite: [1, 1.25] as const,
  desktop: [1, 1.5] as const,
};

/**
 * The fixed stage behind the film. It sleeps (frameloop "never") whenever the
 * film section is off screen, so the rest of the page costs nothing.
 *
 * Adaptive resolution: low-end machines and phones operate with a lean DPR range [1, 1.25].
 * High-end desktops run at [1, 1.5]. If frame drops occur, PerformanceMonitor steps down DPR.
 */
export default function FilmCanvas({ isMobile, isLite = false, reducedMotion }: FilmCanvasProps) {
  const [active, setActive] = useState(film.get().active);
  const [degraded, setDegraded] = useState(false);

  const useLite = isMobile || isLite || degraded;
  const [lo, hi] = useLite ? DPR_RANGE.lite : DPR_RANGE.desktop;

  const [dpr, setDpr] = useState<number>(() => {
    if (useLite) return 1.0;
    if (typeof window !== 'undefined') {
      return Math.min(window.devicePixelRatio || 1, 1.5);
    }
    return 1.25;
  });

  useEffect(() => film.subscribe(() => setActive(film.get().active)), []);

  return (
    <div
      aria-hidden
      // 100lvh, not inset-0: the canvas keeps one size while a phone's URL bar slides in
      // and out, so the GPU never reallocates its buffers mid-scroll.
      className="pointer-events-none fixed left-0 top-0 z-0 h-[100lvh] w-full transition-opacity duration-700"
      style={{ opacity: active ? 1 : 0 }}
    >
      <Canvas
        frameloop={active ? 'always' : 'never'}
        // Tone mapping happens in the lens (post stack) on every device.
        flat
        dpr={dpr}
        resize={{ debounce: 250, scroll: false }}
        camera={{ position: [0, 0.15, 8.6], fov: 32, near: 0.1, far: 60 }}
        gl={{ antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false }}
      >
        <PerformanceMonitor
          flipflops={3}
          onDecline={() => {
            setDegraded(true);
            setDpr(lo);
          }}
          onFallback={() => {
            setDegraded(true);
            setDpr(lo);
          }}
          onChange={({ factor }) => {
            if (factor < 0.6) setDegraded(true);
            setDpr(Math.round((lo + (hi - lo) * factor) * 20) / 20);
          }}
        >
          <Suspense fallback={null}>
            <FilmScene isMobile={isMobile} isLite={useLite} reducedMotion={reducedMotion} />
          </Suspense>
        </PerformanceMonitor>
      </Canvas>
    </div>
  );
}
