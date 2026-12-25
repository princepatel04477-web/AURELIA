'use client';

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, PresentationControls } from '@react-three/drei';
import * as THREE from 'three';
import { getMicroSurface, METALS, type MetalKey, useLooseDiamond, useRingGeometry } from '@/components/film/useRingAsset';
import { StudioEnvironment, useBakedEnvironment } from '@/components/film/Studio';
import { StoneMaterial } from '@/components/film/StoneMaterial';
import { FrameGovernor } from '@/components/three/quality';

export type HeroModel = 'halo' | 'solitaire' | 'bracelet' | 'hoops';

type Props = {
  model: HeroModel;
  isMobile: boolean;
  /** False while the hero is off screen: the canvas stops drawing. */
  active: boolean;
  still: boolean;
  onReady: () => void;
  /** 0 full, 1 lower resolution, 2 lower still with cheap stones. */
  level: number;
  onSlow: (fps: number) => void;
};

export default function ShopHeroScene({ model, isMobile, active, still, onReady, level, onSlow }: Props) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={level >= 2 ? 0.8 : level === 1 ? 1 : isMobile ? [1, 1.25] : [1, 1.5]}
      camera={{ position: [0, 0.5, 7.6], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.AgXToneMapping;
        gl.toneMappingExposure = 1.15;
      }}
    >
      <Suspense fallback={null}>
        <Piece model={model} lite={isMobile} cheap={level >= 2} still={still} onReady={onReady} />
        <FrameGovernor onSlow={onSlow} />
        <StudioEnvironment isMobile={isMobile} />
      </Suspense>
    </Canvas>
  );
}

/**
 * What the stones see. A diamond only looks white if there is light for it to
 * return, so this is a bright tent broken up by dark cards, which give the
 * facets their contrast. Painted once; the metal keeps the darker studio.
 */
function useStoneLight(): THREE.Texture {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    const sky = ctx.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, '#ffffff');
    sky.addColorStop(0.5, '#cfd3da');
    sky.addColorStop(1, '#6d6a70');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1024, 512);
    // A fixed scatter, so the stones look the same on every visit.
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i += 1) {
      ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#1a1418' : '#4b454d';
      ctx.fillRect(random() * 1024, random() * 512, 14 + random() * 70, 14 + random() * 70);
    }
    const map = new THREE.CanvasTexture(canvas);
    map.mapping = THREE.EquirectangularReflectionMapping;
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

type PartProps = { envMap: THREE.Texture; lite: boolean; cheap: boolean };

function Metal({ metal }: { metal: MetalKey }) {
  const micro = useMemo(() => getMicroSurface(), []);
  return (
    <meshStandardMaterial
      color={METALS[metal].color}
      metalness={1}
      roughness={METALS[metal].roughness}
      roughnessMap={micro}
      envMapIntensity={1.5}
    />
  );
}

/** The house ring: the same model the film assembles. */
function Halo({ envMap, lite, cheap }: PartProps) {
  const { band, diamonds, ao } = useRingGeometry();
  return (
    <group>
      <mesh geometry={band}>
        <meshStandardMaterial color={METALS.yellow.color} metalness={1} roughness={0.2} aoMap={ao} envMapIntensity={1.4} />
      </mesh>
      <mesh geometry={diamonds}>
        <StoneMaterial envMap={envMap} lite={lite} cheap={cheap} />
      </mesh>
    </group>
  );
}

/** A single brilliant held in four tapered prongs on a low, plain band. */
function Solitaire({ envMap, lite, cheap }: PartProps) {
  const stone = useLooseDiamond();
  return (
    <group position={[0, -0.25, 0]}>
      <mesh scale={[1, 1, 0.9]}>
        <torusGeometry args={[1.15, 0.11, 48, 160]} />
        <Metal metal="yellow" />
      </mesh>
      <mesh geometry={stone} position={[0, 1.62, 0]} scale={0.95}>
        <StoneMaterial envMap={envMap} lite={lite} cheap={cheap} />
      </mesh>
      <mesh position={[0, 1.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.24, 0.04, 16, 64]} />
        <Metal metal="yellow" />
      </mesh>
      {[0, 1, 2, 3].map((i) => {
        const a = Math.PI / 4 + (i * Math.PI) / 2;
        return (
          <group key={i} rotation={[0, a, 0]}>
            {/* Leans out from the collet to hold the girdle. */}
            <mesh position={[0, 1.48, 0.34]} rotation={[0.42, 0, 0]}>
              <cylinderGeometry args={[0.032, 0.06, 0.58, 16]} />
              <Metal metal="yellow" />
            </mesh>
            <mesh position={[0, 1.75, 0.46]}>
              <sphereGeometry args={[0.048, 16, 16]} />
              <Metal metal="yellow" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

const LINE_STONES = 40;
const LINE_RADIUS = 1.6;

/** Forty stones in a continuous line, each in its own white gold collet. */
function Bracelet({ envMap, lite, cheap }: PartProps) {
  const stone = useLooseDiamond();
  const stones = useRef<THREE.InstancedMesh>(null);
  const collets = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const item = new THREE.Object3D();
    for (let i = 0; i < LINE_STONES; i += 1) {
      const a = (i / LINE_STONES) * Math.PI * 2;
      item.position.set(Math.cos(a) * LINE_RADIUS, 0, Math.sin(a) * LINE_RADIUS);
      // Table outwards, girdle edge to edge around the wrist.
      item.lookAt(item.position.x * 2, 0, item.position.z * 2);
      item.rotateX(Math.PI / 2);
      item.scale.setScalar(0.235);
      item.updateMatrix();
      stones.current?.setMatrixAt(i, item.matrix);

      item.position.multiplyScalar(0.965);
      item.scale.setScalar(1);
      item.updateMatrix();
      collets.current?.setMatrixAt(i, item.matrix);
    }
    if (stones.current) stones.current.instanceMatrix.needsUpdate = true;
    if (collets.current) collets.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group rotation={[0.62, 0, -0.12]}>
      <instancedMesh ref={collets} args={[undefined, undefined, LINE_STONES]}>
        <cylinderGeometry args={[0.12, 0.085, 0.09, 20]} />
        <Metal metal="white" />
      </instancedMesh>
      <instancedMesh ref={stones} args={[stone, undefined, LINE_STONES]}>
        <StoneMaterial envMap={envMap} lite={lite} cheap={cheap} bounces={2} />
      </instancedMesh>
    </group>
  );
}

/** Hammered gold rod, weighted so the pair hangs like a drawn line. */
function Hoops() {
  const geometry = useMemo(() => {
    const g = new THREE.TorusGeometry(0.85, 0.12, 40, 180);
    const position = g.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < position.count; i += 1) {
      v.fromBufferAttribute(position, i);
      const angle = Math.atan2(v.y, v.x);
      // Thin at the hinge, heavy at the foot.
      const weight = 0.55 + 0.75 * (0.5 - 0.5 * Math.sin(angle));
      const cx = Math.cos(angle) * 0.85;
      const cy = Math.sin(angle) * 0.85;
      // The hammer marks: shallow, uneven dents.
      const dent = 1 + 0.012 * Math.sin(angle * 17 + v.z * 14) * Math.sin(angle * 11);
      position.setXYZ(i, cx + (v.x - cx) * weight * dent, cy + (v.y - cy) * weight * dent, v.z * weight * dent);
    }
    g.computeVertexNormals();
    return g;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group>
      <mesh geometry={geometry} position={[-0.85, 0.1, 0.1]} rotation={[0, 0.55, 0.06]}>
        <Metal metal="yellow" />
      </mesh>
      <mesh geometry={geometry} position={[0.85, -0.1, -0.1]} rotation={[0, -0.55, -0.06]}>
        <Metal metal="yellow" />
      </mesh>
    </group>
  );
}

/** Reports after a few drawn frames, when shaders and stones are built. */
function Ready({ onReady }: { onReady: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    if (frames.current < 3 && ++frames.current === 3) onReady();
  });
  return null;
}

function Piece({ model, lite, cheap, still, onReady }: { model: HeroModel; lite: boolean; cheap: boolean; still: boolean; onReady: () => void }) {
  const envMap = useBakedEnvironment();
  const stoneLight = useStoneLight();
  const spin = useRef<THREE.Group>(null);
  const entrance = useRef(1);
  const shown = useRef(model);

  // A newly picked piece swings into place. The first one stays put, matching its still.
  useEffect(() => {
    if (shown.current === model) return;
    shown.current = model;
    entrance.current = 0;
  }, [model]);

  useFrame((_, delta) => {
    const group = spin.current;
    if (!group) return;
    entrance.current = THREE.MathUtils.damp(entrance.current, 1, 4, delta);
    group.scale.setScalar(0.82 + 0.18 * entrance.current);
    if (!still) group.rotation.y += delta * (0.24 + (1 - entrance.current) * 4);
  });

  if (!envMap) return null;

  return (
    <>
      <PresentationControls global={false} cursor snap speed={1.6} rotation={[0.12, 0, 0]} polar={[-0.45, 0.55]} azimuth={[-Infinity, Infinity]}>
        <group ref={spin}>
          {model === 'halo' ? <Halo envMap={stoneLight} lite={lite} cheap={cheap} /> : null}
          {model === 'solitaire' ? <Solitaire envMap={stoneLight} lite={lite} cheap={cheap} /> : null}
          {model === 'bracelet' ? <Bracelet envMap={stoneLight} lite={lite} cheap={cheap} /> : null}
          {model === 'hoops' ? <Hoops /> : null}
          {/* Mounts only once the piece beside it has loaded. */}
          <Ready onReady={onReady} />
        </group>
      </PresentationControls>
      <ContactShadows key={model} position={[0, -1.85, 0]} opacity={0.6} scale={8} blur={2.8} far={3.5} color="#000000" frames={1} />
    </>
  );
}
