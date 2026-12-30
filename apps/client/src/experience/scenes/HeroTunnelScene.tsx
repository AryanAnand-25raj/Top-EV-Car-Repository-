import { useMemo } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import type { QualityTier } from '../CanvasRoot.js';
import { WaterSurface } from './WaterSurface.js';

export interface HeroQualityConfig {
  tier: QualityTier;
  usePlanarReflector: boolean;
  reflectorResolution: number;
  enableBloom: boolean;
  ribCount: number;
  dpr: [number, number];
}

export function getHeroQualityConfig(tier: QualityTier): HeroQualityConfig {
  if (tier === 'mobile') {
    return {
      tier: 'mobile',
      usePlanarReflector: false,
      reflectorResolution: 0,
      enableBloom: false,
      ribCount: 9,
      dpr: [1, 1.25],
    };
  }
  return {
    tier: 'high',
    usePlanarReflector: true,
    reflectorResolution: 512,
    enableBloom: true,
    ribCount: 15,
    dpr: [1, 1.75],
  };
}

export interface HeroTunnelSceneProps {
  accentColor: string;
  qualityTier: QualityTier;
  animateMotion?: boolean;
  visible?: boolean;
}

/**
 * Architectural subterranean EV tunnel with ribbed vaulted arches, wet reflective
 * roadway, animated GLSL water sheen, emissive overhead LED fixtures, and distant
 * atmospheric exit portal.
 */
export function HeroTunnelScene({
  accentColor,
  qualityTier,
  animateMotion = true,
  visible = true,
}: HeroTunnelSceneProps) {
  const config = useMemo(() => getHeroQualityConfig(qualityTier), [qualityTier]);

  const ribZPositions = useMemo(() => {
    const startZ = -34;
    const endZ = 22;
    const step = (endZ - startZ) / Math.max(config.ribCount - 1, 1);
    return Array.from({ length: config.ribCount }, (_, i) => startZ + i * step);
  }, [config.ribCount]);

  if (!visible) return null;

  return (
    <group name="HeroTunnelScene">
      {/* Main architectural tunnel vault shell */}
      <mesh position={[0, 0, -6]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <cylinderGeometry args={[7.4, 7.4, 68, 36, 1, true, 0, Math.PI]} />
        <meshStandardMaterial
          color="#0a0f18"
          roughness={0.74}
          metalness={0.28}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Structural arch ribs + overhead emissive ceiling fixtures */}
      {ribZPositions.map((z, idx) => (
        <group key={`rib-${idx}`} position={[0, 0, z]}>
          <mesh rotation={[0, 0, 0]}>
            <torusGeometry args={[7.15, 0.16, 10, 32, Math.PI]} />
            <meshStandardMaterial color="#131c2b" roughness={0.58} metalness={0.52} />
          </mesh>

          {/* Overhead linear LED ceiling bar (emissive > 1 for selective Bloom) */}
          <mesh position={[0, 6.85, 0]}>
            <boxGeometry args={[2.1, 0.08, 0.24]} />
            <meshStandardMaterial
              color="#f8fafc"
              emissive="#e0f2fe"
              emissiveIntensity={2.5}
              toneMapped={false}
            />
          </mesh>

          {/* Side accent beacon bars */}
          {[-1, 1].map((side) => (
            <mesh key={`beacon-${side}`} position={[side * 5.95, 2.25, 0]}>
              <boxGeometry args={[0.07, 0.95, 0.14]} />
              <meshStandardMaterial
                color={accentColor}
                emissive={accentColor}
                emissiveIntensity={2.1}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Raised side curbs & emissive guide strips */}
      {[-1, 1].map((side) => (
        <group key={`curb-${side}`} position={[side * 5.4, 0.18, -6]}>
          <mesh receiveShadow>
            <boxGeometry args={[1.6, 0.36, 68]} />
            <meshStandardMaterial color="#0e1522" roughness={0.68} metalness={0.35} />
          </mesh>
          <mesh position={[-side * 0.82, 0.1, 0]}>
            <boxGeometry args={[0.04, 0.05, 66]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={1.85}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Wet reflective tunnel roadway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} receiveShadow>
        <planeGeometry args={[12.4, 70]} />
        {config.usePlanarReflector ? (
          <MeshReflectorMaterial
            blur={[260, 90]}
            resolution={config.reflectorResolution}
            mixBlur={1.25}
            mixStrength={1.65}
            roughness={0.28}
            depthScale={0.55}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#070b14"
            metalness={0.52}
            mirror={0.45}
          />
        ) : (
          <meshStandardMaterial color="#070b14" roughness={0.22} metalness={0.68} />
        )}
      </mesh>

      {/* Custom GLSL animated water sheen across wet floor */}
      <WaterSurface
        accentColor={accentColor}
        animateMotion={animateMotion}
        position={[0, 0.015, -6]}
        size={[12.2, 68]}
        opacity={config.usePlanarReflector ? 0.28 : 0.48}
      />

      {/* Distant atmospheric exit light portal */}
      <mesh position={[0, 3.2, -39.5]}>
        <circleGeometry args={[6.4, 32]} />
        <meshBasicMaterial color="#0e1b30" transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 3.4, -39.2]}>
        <ringGeometry args={[4.4, 5.4, 36]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={1.6}
          toneMapped={false}
          transparent
          opacity={0.75}
        />
      </mesh>
    </group>
  );
}
