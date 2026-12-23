'use client';

import { useEffect, useState } from 'react';

export type ViewportTier = {
  /** Coarse pointer, tablet, or phone viewport */
  isMobile: boolean;
  /** True on low-end hardware: integrated GPU, <= 4 CPU threads, or <= 4 GB RAM */
  isLowEnd: boolean;
  /** True if mobile OR low-end: use fast, lightweight editorial presentation */
  isLite: boolean;
  /** Client-only flag so the first paint never guesses. */
  ready: boolean;
};

const MOBILE_QUERY = '(max-width: 768px), (pointer: coarse)';

function isMobileDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia(MOBILE_QUERY).matches ||
    /android|iphone|ipad|ipod|mobile|tablet/i.test(navigator.userAgent)
  );
}

function detectLowEndHardware(): boolean {
  if (typeof window === 'undefined') return false;

  // 1. Mobile & tablet devices are always treated as lite
  if (isMobileDevice()) {
    return true;
  }

  // 2. CPU cores check: <= 4 cores is typical for low-end / budget / older laptops
  const cores = navigator.hardwareConcurrency;
  if (cores !== undefined && cores <= 4) return true;

  // 3. RAM check: <= 4 GB is low-end
  const memory = (navigator as unknown as { deviceMemory?: number }).deviceMemory;
  if (memory !== undefined && memory <= 4) return true;

  // 4. WebGL GPU renderer inspection (integrated, software, or budget laptop GPUs)
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (gl) {
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        const renderer = (gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
        const vendor = (gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || '').toLowerCase();

        const isSlowGPU =
          renderer.includes('intel') ||
          renderer.includes('hd graphics') ||
          renderer.includes('uhd') ||
          renderer.includes('iris') ||
          renderer.includes('mali') ||
          renderer.includes('adreno') ||
          renderer.includes('powervr') ||
          renderer.includes('vivante') ||
          renderer.includes('llvmpipe') ||
          renderer.includes('swiftshader') ||
          renderer.includes('software') ||
          renderer.includes('basic render') ||
          renderer.includes('microsoft') ||
          renderer.includes('radeon(tm) vega') ||
          renderer.includes('radeon vega') ||
          renderer.includes('radeon graphics') ||
          renderer.includes('amd custom gpu') ||
          renderer.includes('geforce gt') ||
          renderer.includes('geforce mx') ||
          (vendor.includes('intel') && !renderer.includes('arc'));

        gl.getExtension('WEBGL_lose_context')?.loseContext();
        if (isSlowGPU) return true;
      }
    }
  } catch {
    // probe failed
  }

  return false;
}

/**
 * Rendering tier. High-end desktop gets full 3D post stack;
 * mobile & low-end PCs get the same film at lighter settings, with native scrolling.
 */
export function useViewportTier(): ViewportTier {
  const [tier, setTier] = useState<ViewportTier>({
    isMobile: false,
    isLowEnd: false,
    isLite: false,
    ready: false,
  });

  useEffect(() => {
    const mql = window.matchMedia(MOBILE_QUERY);
    const sync = () => {
      const mobile = isMobileDevice();
      const lowEnd = detectLowEndHardware();
      setTier({
        isMobile: mobile,
        isLowEnd: lowEnd,
        isLite: mobile || lowEnd,
        ready: true,
      });
    };

    sync();
    mql.addEventListener('change', sync);

    return () => mql.removeEventListener('change', sync);
  }, []);

  return tier;
}

/**
 * One-shot capability probe for the CSS fallbacks in the hero.
 * Never creates a persistent context — it is drawn and destroyed immediately.
 */
export type WebGL2Support = {
  supported: boolean;
  isLowEndGPU: boolean;
  /** False until the probe has answered — the reveal must not act on a guess. */
  ready: boolean;
};

export function useWebGL2Support(): WebGL2Support {
  const [support, setSupport] = useState<WebGL2Support>({
    supported: false,
    isLowEndGPU: false,
    ready: false,
  });

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      const gl = canvas.getContext('webgl2');
      let isLowEndGPU = false;
      if (gl) {
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        if (debugInfo) {
          const renderer = (gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '').toLowerCase();
          const vendor = (gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || '').toLowerCase();
          isLowEndGPU =
            renderer.includes('intel') ||
            renderer.includes('hd graphics') ||
            renderer.includes('uhd') ||
            renderer.includes('iris') ||
            renderer.includes('mali') ||
            renderer.includes('adreno') ||
            renderer.includes('llvmpipe') ||
            renderer.includes('swiftshader') ||
            renderer.includes('basic render') ||
            renderer.includes('radeon(tm) vega') ||
            renderer.includes('radeon graphics') ||
            (vendor.includes('intel') && !renderer.includes('arc'));
        }
      }
      setSupport({ supported: Boolean(gl), isLowEndGPU, ready: true });
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      setSupport({ supported: false, isLowEndGPU: true, ready: true });
    }
  }, []);

  return support;
}
