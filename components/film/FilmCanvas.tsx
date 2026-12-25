'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { FilmScene } from './FilmScene';
import { film } from './filmStore';
import { FrameGovernor, isSoftwareGPU } from '@/components/three/quality';

type FilmCanvasProps = {
  isMobile: boolean;
  isLite?: boolean;
  reducedMotion: boolean;
};

/**
 * The fixed stage behind the film. It sleeps (frameloop "never") whenever the
 * film section is off screen, so the rest of the page costs nothing.
 *
 * Quality follows the measured frame rate: full, then 1x resolution, then
 * below 1x with no lens effects, fewer particles and cheap stones.
 */
export default function FilmCanvas({ isMobile, isLite = false, reducedMotion }: FilmCanvasProps) {
  const [active, setActive] = useState(film.get().active);
  const [level, setLevel] = useState(() => (isSoftwareGPU() ? 2 : 0));
  // The first step down is resolution only: changing the materials means
  // rebuilding them, which would itself freeze the scroll.
  const lite = isMobile || isLite;
  // Draws while still hidden until it is built, so nothing is left to do on arrival.
  const [built, setBuilt] = useState(false);
  const onBuilt = useCallback(() => setBuilt(true), []);
  const full = typeof window === 'undefined' ? 1.25 : Math.min(window.devicePixelRatio || 1, isMobile || isLite ? 1.25 : 1.5);
  const dpr = level >= 2 ? (isSoftwareGPU() ? 0.5 : 0.75) : level === 1 ? 1 : full;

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
        frameloop={active || !built ? 'always' : 'never'}
        // Tone mapping happens in the lens (post stack), or on the renderer without one.
        flat
        dpr={dpr}
        resize={{ debounce: 250, scroll: false }}
        camera={{ position: [0, 0.15, 8.6], fov: 32, near: 0.1, far: 60 }}
        gl={{ antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false }}
      >
        <Suspense fallback={null}>
          <FilmScene isMobile={isMobile} isLite={lite} cheap={level >= 2} reducedMotion={reducedMotion} onBuilt={onBuilt} />
          {active ? <FrameGovernor onSlow={() => setLevel((now) => Math.min(2, now + 1))} /> : null}
        </Suspense>
      </Canvas>
    </div>
  );
}
