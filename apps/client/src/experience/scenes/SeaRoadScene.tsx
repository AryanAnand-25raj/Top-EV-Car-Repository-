import { useMemo } from 'react';
import type { QualityTier } from '../CanvasRoot.js';
import { WaterSurface } from './WaterSurface.js';

export interface SeaRoadSceneProps {
  accentColor: string;
  qualityTier: QualityTier;
  animateMotion?: boolean;
  visible?: boolean;
}

/**
 * Exterior coastal sea-road causeway connecting the tunnel exit (`z = -40`)
 * across open animated ocean water directly to the architectural EV dealership
 * pavilion doors (`z = -132`).
 */
export function SeaRoadScene({
  accentColor,
  qualityTier,
  animateMotion = true,
  visible = true,
}: SeaRoadSceneProps) {
  const lampZPositions = useMemo(() => {
    const step = qualityTier === 'mobile' ? 14 : 9;
    const list: number[] = [];
    for (let z = -44; z >= -124; z -= step) {
      list.push(z);
    }
    return list;
  }, [qualityTier]);

  if (!visible) return null;

  return (
    <group name="SeaRoadScene">
      {/* Expansive open ocean plane flanking both sides of the sea-road causeway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.42, -88]}>
        <planeGeometry args={[180, 140]} />
        <meshStandardMaterial color="#04111f" roughness={0.28} metalness={0.55} />
      </mesh>
      <WaterSurface
        accentColor={accentColor}
        animateMotion={animateMotion}
        position={[0, -0.36, -88]}
        size={[180, 138]}
        opacity={0.52}
      />

      {/* Elevated dark basalt coastal causeway road deck */}
      <mesh position={[0, -0.08, -86]} receiveShadow>
        <boxGeometry args={[9.2, 0.24, 96]} />
        <meshStandardMaterial color="#0c121e" roughness={0.44} metalness={0.38} />
      </mesh>

      {/* Center dashed guide strip */}
      {lampZPositions.map((z, idx) => (
        <mesh key={`dash-${idx}`} position={[0, 0.055, z]}>
          <boxGeometry args={[0.14, 0.02, 2.8]} />
          <meshStandardMaterial
            color="#e2e8f0"
            emissive="#cbd5e1"
            emissiveIntensity={1.1}
          />
        </mesh>
      ))}

      {/* Causeway side barriers + glowing coastal guide stanchions */}
      {[-1, 1].map((side) => (
        <group key={`barrier-${side}`}>
          <mesh position={[side * 4.55, 0.34, -86]}>
            <boxGeometry args={[0.24, 0.62, 96]} />
            <meshStandardMaterial color="#162133" roughness={0.52} metalness={0.48} />
          </mesh>
          <mesh position={[side * 4.38, 0.48, -86]}>
            <boxGeometry args={[0.05, 0.05, 95]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={1.9}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Architectural EV Dealership Pavilion at causeway terminus (z = -132) */}
      <group position={[0, 0, -132]} name="DealershipPavilion">
        {/* Plaza apron */}
        <mesh position={[0, -0.05, 4]} receiveShadow>
          <boxGeometry args={[28, 0.22, 18]} />
          <meshStandardMaterial color="#101827" roughness={0.34} metalness={0.45} />
        </mesh>

        {/* Structural pavilion facade frame */}
        <mesh position={[0, 5.4, -2.5]}>
          <boxGeometry args={[24, 0.55, 10]} />
          <meshStandardMaterial color="#152033" roughness={0.4} metalness={0.62} />
        </mesh>
        {[-9.5, -4.6, 4.6, 9.5].map((x) => (
          <mesh key={`col-${x}`} position={[x, 2.7, 2]}>
            <boxGeometry args={[0.55, 5.4, 0.7]} />
            <meshStandardMaterial color="#1b283d" roughness={0.42} metalness={0.58} />
          </mesh>
        ))}

        {/* Illuminated architectural showroom glass portal doors */}
        <mesh position={[0, 2.4, 2.1]}>
          <planeGeometry args={[8.4, 4.6]} />
          <meshStandardMaterial
            color="#0b1a2e"
            emissive={accentColor}
            emissiveIntensity={1.35}
            roughness={0.12}
            metalness={0.75}
            toneMapped={false}
          />
        </mesh>

        {/* Roof fascia linear accent light */}
        <mesh position={[0, 5.2, 2.55]}>
          <boxGeometry args={[22.4, 0.14, 0.12]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive={accentColor}
            emissiveIntensity={2.4}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
