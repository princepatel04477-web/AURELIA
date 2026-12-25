'use client';

import { MeshRefractionMaterial } from '@react-three/drei';
import type * as THREE from 'three';

type StoneMaterialProps = {
  envMap: THREE.Texture;
  /** Phones: fewer internal bounces and softer dispersion — still real refraction. */
  lite: boolean;
  bounces?: number;
  /** Slow devices: a faceted mirror in place of ray tracing, a fraction of the cost. */
  cheap?: boolean;
};

/**
 * Diamond: true refraction — rays bounce inside the stone's facets (BVH),
 * with chromatic dispersion for fire. Phones keep the same shader with two
 * bounces; the frame-rate monitor in the canvas trims resolution if needed.
 */
export function StoneMaterial({ envMap, lite, bounces = 3, cheap = false }: StoneMaterialProps) {
  if (cheap) {
    return <meshStandardMaterial key="cheap" envMap={envMap} envMapIntensity={1.15} color="#ffffff" emissive="#565b66" metalness={1} roughness={0.02} flatShading />;
  }
  return (
    <MeshRefractionMaterial
      // drei builds the stone's BVH only on mount, yet swaps in a new material when
      // these settings change. Remount with it, or the new one has no geometry and
      // the GPU refuses to draw the stones.
      key={lite ? 'lite' : 'full'}
      envMap={envMap}
      bounces={lite ? Math.min(2, bounces) : bounces}
      ior={2.42}
      fresnel={1}
      aberrationStrength={lite ? 0.004 : 0.006}
      // Full three-channel dispersion on desktop (fast mode left a red streak in the table).
      fastChroma={lite}
      toneMapped={false}
    />
  );
}
