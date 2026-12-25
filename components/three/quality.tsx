'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * True when WebGL is drawn by the processor instead of a graphics chip (old or
 * blocked drivers, virtual machines). Such machines manage a few frames a
 * second at best, so they get stills and the lightest scene.
 */
let software: boolean | null = null;
export function isSoftwareGPU(): boolean {
  if (software !== null) return software;
  if (typeof document === 'undefined') return false;
  const gl = document.createElement('canvas').getContext('webgl2');
  const info = gl?.getExtension('WEBGL_debug_renderer_info');
  const name = gl && info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  software = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  return software;
}

/** Frames a second below which a scene should get lighter. */
const TARGET = 45;

/**
 * Watches the real frame rate of the canvas it sits in and reports when it is
 * too slow, so quality follows the device rather than a guess about it.
 * Quality only ever steps down: stepping back up would flicker.
 */
export function FrameGovernor({ onSlow }: { onSlow: (fps: number) => void }) {
  const meter = useRef({ warm: 0, time: 0, frames: 0 });
  useFrame((_, delta) => {
    const m = meter.current;
    // A long gap is a paused tab or canvas, not a slow frame.
    if (delta > 1 || document.hidden) return;
    // Shader builds make the first moments slow on every machine.
    if (m.warm < 1.2) {
      m.warm += delta;
      return;
    }
    m.time += delta;
    m.frames += 1;
    if (m.time < 1.2 || m.frames < 3) return;
    const fps = m.frames / m.time;
    m.time = 0;
    m.frames = 0;
    if (fps < TARGET) {
      m.warm = 0;
      onSlow(fps);
    }
  });
  return null;
}
