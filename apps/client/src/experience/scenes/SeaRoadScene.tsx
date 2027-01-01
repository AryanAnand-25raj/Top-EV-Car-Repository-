import { useMemo } from 'react';
import type { QualityTier } from '../CanvasRoot.js';
import { getProceduralPbrTextures } from '../materials/pbr-textures.js';
import { WaterSurface } from './WaterSurface.js';

export interface SeaRoadSceneProps {
  accentColor: string;
  qualityTier: QualityTier;
  doorOpenFactor?: number;
  animateMotion?: boolean;
  visible?: boolean;
}

/**
 * Exterior coastal sea-road causeway with viaduct suspension pylons, animated
 * ocean waves on both flanks, and a modern illuminated glass EV dealership pavilion
 * whose twin glass doors physically slide open as the car arrives (`doorOpenFactor`).
 */
export function SeaRoadScene({
  accentColor,
  qualityTier,
  doorOpenFactor = 0,
  animateMotion = true,
  visible = true,
}: SeaRoadSceneProps) {
  const textures = useMemo(() => getProceduralPbrTextures(), []);

  const lampZPositions = useMemo(() => {
    const step = qualityTier === 'mobile' ? 14 : 8;
    const list: number[] = [];
    for (let z = -44; z >= -124; z -= step) {
      list.push(z);
    }
    return list;
  }, [qualityTier]);

  if (!visible) return null;

  const doorSlideOffset = doorOpenFactor * 3.1;

  return (
    <group name="SeaRoadScene">
      {/* Expansive dark coastal ocean flanking both sides of the sea-road causeway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.45, -88]}>
        <planeGeometry args={[210, 150]} />
        <meshStandardMaterial color="#031120" roughness={0.24} metalness={0.62} />
      </mesh>
      <WaterSurface
        accentColor={accentColor}
        animateMotion={animateMotion}
        position={[0, -0.36, -88]}
        size={[205, 146]}
        opacity={0.58}
      />

      {/* Elevated wet basalt coastal causeway road deck */}
      <mesh position={[0, -0.08, -86]} receiveShadow>
        <boxGeometry args={[9.4, 0.24, 96]} />
        <meshStandardMaterial
          map={textures.asphaltMap}
          roughnessMap={textures.asphaltRoughness}
          color="#0e1522"
          roughness={0.42}
          metalness={0.4}
        />
      </mesh>

      {/* Center luminous highway markers */}
      {lampZPositions.map((z, idx) => (
        <mesh key={`dash-${idx}`} position={[0, 0.055, z]}>
          <boxGeometry args={[0.14, 0.02, 2.8]} />
          <meshStandardMaterial
            color="#f8fafc"
            emissive="#cbd5e1"
            emissiveIntensity={1.25}
          />
        </mesh>
      ))}

      {/* Sleek coastal bridge lighting masts */}
      {[-64, -84, -104].map((zPylon) => (
        <group key={`pylon-${zPylon}`} position={[0, 0, zPylon]}>
          {[-1, 1].map((side) => (
            <group key={`tower-${side}`} position={[side * 5.2, 4.4, 0]}>
              <mesh>
                <boxGeometry args={[0.32, 9.2, 0.42]} />
                <meshStandardMaterial color="#182438" roughness={0.42} metalness={0.65} />
              </mesh>
              <mesh position={[-side * 0.2, 4.2, 0]}>
                <boxGeometry args={[0.08, 0.9, 0.14]} />
                <meshStandardMaterial
                  color={accentColor}
                  emissive={accentColor}
                  emissiveIntensity={2.3}
                  toneMapped={false}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Causeway side barriers + glowing coastal guide rails */}
      {[-1, 1].map((side) => (
        <group key={`barrier-${side}`}>
          <mesh position={[side * 4.65, 0.34, -86]}>
            <boxGeometry args={[0.24, 0.62, 96]} />
            <meshStandardMaterial color="#172234" roughness={0.48} metalness={0.5} />
          </mesh>
          <mesh position={[side * 4.48, 0.48, -86]}>
            <boxGeometry args={[0.05, 0.055, 95]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={2.1}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Architectural Glass EV Dealership Pavilion at causeway terminus (z = -132) */}
      <group position={[0, 0, -132]} name="DealershipPavilion">
        {/* Plaza apron */}
        <mesh position={[0, -0.05, 4]} receiveShadow>
          <boxGeometry args={[30, 0.22, 18]} />
          <meshStandardMaterial
            map={textures.concreteMap}
            color="#111a2b"
            roughness={0.32}
            metalness={0.48}
          />
        </mesh>

        {/* Warm glowing showroom interior visible as sliding glass doors part */}
        <mesh position={[0, 2.5, -7.6]}>
          <planeGeometry args={[24, 5.4]} />
          <meshStandardMaterial
            color="#12233b"
            emissive="#7f766a"
            emissiveIntensity={.56}
            toneMapped={false}
          />
        </mesh>

        {[-6,-3,0,3,6].map(x=>(
          <group key={x}>
            <mesh position={[x,4.99,-2]}>
              <boxGeometry args={[.095,.045,9]}/>
              <meshStandardMaterial emissive="#fff1d8" emissiveIntensity={2.4} />
            </mesh>
            <mesh position={[x,2.4,-7.4]}>
              <boxGeometry args={[.15,5,.2]}/>
              <meshStandardMaterial color="#121720"/>
            </mesh>
          </group>
        ))}
        <mesh position={[0,0,-2.6]}>
          <boxGeometry args={[26,.13,11]}/>
          <meshStandardMaterial color="#545250" roughness={.28} metalness={.38}/>
        </mesh>
        {/* Architectural cantilever roof canopy */}
        <mesh position={[0, 5.5, -2.5]}>
          <boxGeometry args={[26, 0.6, 11]} />
          <meshStandardMaterial color="#162236" roughness={0.38} metalness={0.68} />
        </mesh>
        {[-10.2, -4.7, 4.7, 10.2].map((x) => (
          <mesh key={`col-${x}`} position={[x, 2.75, 2]}>
            <boxGeometry args={[0.55, 5.5, 0.72]} />
            <meshStandardMaterial color="#1d2b42" roughness={0.4} metalness={0.62} />
          </mesh>
        ))}

        {/* Twin sliding glass dealership entrance doors */}
        <mesh position={[-2.1 - doorSlideOffset, 2.4, 2.1]}>
          <boxGeometry args={[4.15, 4.65, 0.1]} />
          <meshPhysicalMaterial
            color="#0c1c30"
            emissive={accentColor}
            emissiveIntensity={0.12}
            roughness={0.08}
            metalness={0.65}
            clearcoat={1}
            transparent
            opacity={0.76}
          />
        </mesh>
        <mesh position={[2.1 + doorSlideOffset, 2.4, 2.1]}>
          <boxGeometry args={[4.15, 4.65, 0.1]} />
          <meshPhysicalMaterial
            color="#0c1c30"
            emissive={accentColor}
            emissiveIntensity={0.12}
            roughness={0.08}
            metalness={0.65}
            clearcoat={1}
            transparent
            opacity={0.76}
          />
        </mesh>

        {/* Illuminated fascia roof line */}
        <mesh position={[0, 5.26, 2.85]}>
          <boxGeometry args={[24.2, 0.14, 0.12]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive={accentColor}
            emissiveIntensity={2.6}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}
