import { useMemo } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import type { QualityTier } from '../CanvasRoot.js';
import { getProceduralPbrTextures } from '../materials/pbr-textures.js';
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
 * Architectural subterranean EV tunnel featuring procedural ribbed concrete PBR
 * textures, puddle-varied planar floor reflections, animated GLSL water sheen,
 * overhead HDR emissive linear fixtures, and volumetric light shafts.
 */
export function HeroTunnelScene({
  accentColor,
  qualityTier,
  animateMotion = true,
  visible = true,
}: HeroTunnelSceneProps) {
  const config = useMemo(() => getHeroQualityConfig(qualityTier), [qualityTier]);
  const textures = useMemo(() => getProceduralPbrTextures(), []);

  const ribZPositions = useMemo(() => {
    const startZ = -34;
    const endZ = 22;
    const step = (endZ - startZ) / Math.max(config.ribCount - 1, 1);
    return Array.from({ length: config.ribCount }, (_, i) => startZ + i * step);
  }, [config.ribCount]);

  if (!visible) return null;

  return (
    <group name="HeroTunnelScene">
      {/* Main architectural ribbed concrete vault shell */}
      <mesh position={[0, 0, -6]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <cylinderGeometry args={[7.4, 7.4, 68, 40, 1, true, 0, Math.PI]} />
        <meshStandardMaterial
          map={textures.concreteMap}
          bumpMap={textures.concreteBump}
          bumpScale={0.04}
          color="#131b2b"
          roughness={0.76}
          metalness={0.28}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Structural brushed-steel arch ribs + HDR emissive ceiling bars + side beacons */}
      {ribZPositions.map((z, idx) => (
        <group key={`rib-${idx}`} position={[0, 0, z]}>
          <mesh>
            <torusGeometry args={[7.15, 0.17, 12, 36, Math.PI]} />
            <meshStandardMaterial color="#182336" roughness={0.5} metalness={0.62} />
          </mesh>

          {/* Overhead linear LED ceiling tube (emissive > 1 for selective Bloom) */}
          <mesh position={[0, 6.85, 0]}>
            <boxGeometry args={[2.35, 0.08, 0.24]} />
            <meshStandardMaterial
              color="#ffffff"
              emissive="#e0f2fe"
              emissiveIntensity={2.8}
              toneMapped={false}
            />
          </mesh>

          {/* Recessed wall accent beacons */}
          {[-1, 1].map((side) => (
            <mesh key={`beacon-${side}`} position={[side * 5.95, 2.25, 0]}>
              <boxGeometry args={[0.075, 1.05, 0.14]} />
              <meshStandardMaterial
                color={accentColor}
                emissive={accentColor}
                emissiveIntensity={2.35}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Subtle overhead atmospheric light cone illuminating hero car */}
      <mesh position={[0, 3.6, 0]}>
        <coneGeometry args={[4.4, 7.2, 24, 1, true]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={0.035}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Raised side concrete curbs & continuous LED guide rails */}
      {[-1, 1].map((side) => (
        <group key={`curb-${side}`} position={[side * 5.4, 0.18, -6]}>
          <mesh receiveShadow>
            <boxGeometry args={[1.6, 0.36, 68]} />
            <meshStandardMaterial
              map={textures.concreteMap}
              color="#111928"
              roughness={0.66}
              metalness={0.36}
            />
          </mesh>
          <mesh position={[-side * 0.82, 0.1, 0]}>
            <boxGeometry args={[0.045, 0.055, 66]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={2.1}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Wet flooded basalt tunnel floor with puddle-varied planar reflections */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} receiveShadow>
        <planeGeometry args={[12.4, 70]} />
        {config.usePlanarReflector ? (
          <MeshReflectorMaterial
            blur={[220, 75]}
            resolution={config.reflectorResolution}
            mixBlur={1.15}
            mixStrength={1.95}
            roughness={0.55}
            roughnessMap={textures.asphaltRoughness}
            map={textures.asphaltMap}
            depthScale={0.62}
            minDepthThreshold={0.35}
            maxDepthThreshold={1.45}
            color="#0b111d"
            metalness={0.58}
            mirror={0.62}
          />
        ) : (
          <meshStandardMaterial
            map={textures.asphaltMap}
            roughnessMap={textures.asphaltRoughness}
            color="#090f1b"
            roughness={0.28}
            metalness={0.68}
          />
        )}
      </mesh>

      {/* Custom GLSL animated water ripple sheen across wet tunnel floor */}
      <WaterSurface
        accentColor={accentColor}
        animateMotion={animateMotion}
        position={[0, 0.015, -6]}
        size={[12.2, 68]}
        opacity={config.usePlanarReflector ? 0.28 : 0.48}
      />

      {/* Distant luminous tunnel exit portal leading out to the coastal sea road */}
      <mesh position={[0, 3.2, -39.5]}>
        <circleGeometry args={[6.4, 36]} />
        <meshBasicMaterial color="#0f2038" transparent opacity={0.92} />
      </mesh>
      <mesh position={[0, 3.4, -39.2]}>
        <ringGeometry args={[4.4, 5.45, 40]} />
        <meshStandardMaterial
          color={accentColor}
          emissive={accentColor}
          emissiveIntensity={2.0}
          toneMapped={false}
          transparent
          opacity={0.82}
        />
      </mesh>
    </group>
  );
}
