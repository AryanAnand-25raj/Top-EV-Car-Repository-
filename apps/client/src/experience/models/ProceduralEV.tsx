import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface ProceduralEVProps {
  bodyStyle: string;
  paintColor: string;
  accentColor: string;
  wheelSpeed?: number;
  animateMotion?: boolean;
}

interface BodyDimensions {
  length: number;
  width: number;
  lowerHeight: number;
  cabinLength: number;
  cabinHeight: number;
  cabinOffsetZ: number;
  clearance: number;
  wheelRadius: number;
}

function getBodyDimensions(bodyStyle: string): BodyDimensions {
  const s = bodyStyle.toLowerCase();
  if (s.includes('sedan') || s.includes('coupe') || s.includes('gt') || s.includes('roadster')) {
    return {
      length: 4.82,
      width: 1.94,
      lowerHeight: 0.52,
      cabinLength: 2.35,
      cabinHeight: 0.44,
      cabinOffsetZ: -0.18,
      clearance: 0.16,
      wheelRadius: 0.35,
    };
  }
  if (s.includes('hatch') || s.includes('micro') || s.includes('city') || s.includes('solar')) {
    return {
      length: 3.75,
      width: 1.72,
      lowerHeight: 0.56,
      cabinLength: 2.05,
      cabinHeight: 0.54,
      cabinOffsetZ: -0.08,
      clearance: 0.18,
      wheelRadius: 0.31,
    };
  }
  if (s.includes('mpv')) {
    return {
      length: 4.7,
      width: 1.86,
      lowerHeight: 0.62,
      cabinLength: 3.05,
      cabinHeight: 0.62,
      cabinOffsetZ: -0.12,
      clearance: 0.19,
      wheelRadius: 0.35,
    };
  }
  // SUV / Crossover default
  return {
    length: 4.58,
    width: 1.92,
    lowerHeight: 0.62,
    cabinLength: 2.48,
    cabinHeight: 0.56,
    cabinOffsetZ: -0.14,
    clearance: 0.22,
    wheelRadius: 0.37,
  };
}

/**
 * Original procedural PBR electric vehicle silhouette parameterized by verified
 * body style and brand paint/accent palette. Used as an honest, zero-license-risk
 * 3D vehicle representation and Suspense fallback until user-supplied licensed GLBs
 * are provided.
 */
export function ProceduralEV({
  bodyStyle,
  paintColor,
  accentColor,
  wheelSpeed = 0,
  animateMotion = true,
}: ProceduralEVProps) {
  const wheelRefs = useRef<Array<THREE.Group | null>>([]);
  const dims = useMemo(() => getBodyDimensions(bodyStyle), [bodyStyle]);

  const wheelPositions = useMemo<[number, number, number][]>(() => {
    const halfTrack = dims.width * 0.46;
    const wheelbaseHalf = dims.length * 0.31;
    return [
      [-halfTrack, dims.wheelRadius, wheelbaseHalf],
      [halfTrack, dims.wheelRadius, wheelbaseHalf],
      [-halfTrack, dims.wheelRadius, -wheelbaseHalf],
      [halfTrack, dims.wheelRadius, -wheelbaseHalf],
    ];
  }, [dims]);

  useFrame((_state, delta) => {
    if (!animateMotion || wheelSpeed === 0) return;
    const spin = delta * wheelSpeed;
    for (const wheel of wheelRefs.current) {
      if (wheel) {
        wheel.rotation.x += spin;
      }
    }
  });

  const lowerCenterY = dims.clearance + dims.lowerHeight * 0.5;
  const cabinCenterY = dims.clearance + dims.lowerHeight + dims.cabinHeight * 0.44;
  const frontZ = dims.length * 0.5 + 0.01;
  const rearZ = -dims.length * 0.5 - 0.01;

  return (
    <group name="ProceduralEV">
      {/* Underbody battery skateboard */}
      <mesh position={[0, dims.clearance + 0.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[dims.width * 0.88, 0.12, dims.length * 0.88]} />
        <meshStandardMaterial color="#090d14" roughness={0.75} metalness={0.35} />
      </mesh>

      {/* Sculpted lower body */}
      <mesh position={[0, lowerCenterY, 0]} castShadow receiveShadow>
        <boxGeometry args={[dims.width, dims.lowerHeight, dims.length]} />
        <meshPhysicalMaterial
          color={paintColor}
          metalness={0.62}
          roughness={0.22}
          clearcoat={0.95}
          clearcoatRoughness={0.12}
        />
      </mesh>

      {/* Sculpted aerodynamic hood taper */}
      <mesh
        position={[0, dims.clearance + dims.lowerHeight * 0.72, dims.length * 0.34]}
        rotation={[0.14, 0, 0]}
        castShadow
      >
        <boxGeometry args={[dims.width * 0.94, dims.lowerHeight * 0.36, dims.length * 0.34]} />
        <meshPhysicalMaterial
          color={paintColor}
          metalness={0.62}
          roughness={0.2}
          clearcoat={0.95}
          clearcoatRoughness={0.1}
        />
      </mesh>

      {/* Panoramic smoked glasshouse */}
      <mesh position={[0, cabinCenterY, dims.cabinOffsetZ]} castShadow>
        <boxGeometry args={[dims.width * 0.8, dims.cabinHeight, dims.cabinLength]} />
        <meshPhysicalMaterial
          color="#0a1220"
          metalness={0.25}
          roughness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.06}
          envMapIntensity={1.6}
        />
      </mesh>

      {/* Roof cap */}
      <mesh
        position={[0, cabinCenterY + dims.cabinHeight * 0.48, dims.cabinOffsetZ - 0.05]}
        castShadow
      >
        <boxGeometry args={[dims.width * 0.74, 0.05, dims.cabinLength * 0.84]} />
        <meshPhysicalMaterial
          color={paintColor}
          metalness={0.65}
          roughness={0.18}
          clearcoat={0.95}
        />
      </mesh>

      {/* Side aerodynamic accent sills */}
      {[-1, 1].map((side) => (
        <mesh
          key={`sill-${side}`}
          position={[side * (dims.width * 0.5 + 0.008), dims.clearance + 0.1, 0]}
        >
          <boxGeometry args={[0.025, 0.05, dims.length * 0.58]} />
          <meshStandardMaterial
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={1.4}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Full-width EV front LED DRL lightbar (emissive > 1 for selective bloom) */}
      <mesh position={[0, lowerCenterY + 0.08, frontZ]}>
        <boxGeometry args={[dims.width * 0.86, 0.055, 0.03]} />
        <meshStandardMaterial
          color="#e0f2fe"
          emissive="#bae6fd"
          emissiveIntensity={2.6}
          toneMapped={false}
        />
      </mesh>

      {/* Lower front aero intake diffuser */}
      <mesh position={[0, dims.clearance + 0.1, frontZ - 0.01]}>
        <boxGeometry args={[dims.width * 0.68, 0.12, 0.04]} />
        <meshStandardMaterial color="#0b111b" roughness={0.65} metalness={0.4} />
      </mesh>

      {/* Continuous rear EV tail lightbar */}
      <mesh position={[0, lowerCenterY + 0.11, rearZ]}>
        <boxGeometry args={[dims.width * 0.88, 0.06, 0.03]} />
        <meshStandardMaterial
          color="#ff3b5c"
          emissive="#ff1e42"
          emissiveIntensity={2.8}
          toneMapped={false}
        />
      </mesh>

      {/* Rear diffuser */}
      <mesh position={[0, dims.clearance + 0.1, rearZ + 0.01]}>
        <boxGeometry args={[dims.width * 0.78, 0.14, 0.05]} />
        <meshStandardMaterial color="#0a0e17" roughness={0.6} metalness={0.45} />
      </mesh>

      {/* Four alloy EV wheels */}
      {wheelPositions.map((pos, idx) => (
        <group
          key={`wheel-${idx}`}
          position={pos}
          ref={(el) => {
            wheelRefs.current[idx] = el;
          }}
        >
          {/* Tire */}
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[dims.wheelRadius, dims.wheelRadius, 0.26, 28]} />
            <meshStandardMaterial color="#11141c" roughness={0.85} metalness={0.12} />
          </mesh>
          {/* Metallic aero rim */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry
              args={[dims.wheelRadius * 0.66, dims.wheelRadius * 0.66, 0.275, 18]}
            />
            <meshStandardMaterial color="#b8c4d6" roughness={0.26} metalness={0.88} />
          </mesh>
          {/* Accent hub ring */}
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry
              args={[dims.wheelRadius * 0.24, dims.wheelRadius * 0.24, 0.285, 12]}
            />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={0.85}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
