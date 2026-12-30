import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getProceduralPbrTextures } from '../materials/pbr-textures.js';
import type { BrandFlagshipConfig } from '../../data/brand-flagships.js';

export interface ProceduralEVProps {
  bodyStyle: string;
  paintColor: string;
  accentColor: string;
  archetype?: BrandFlagshipConfig['archetype'];
  wheelSpeed?: number;
  animateMotion?: boolean;
}

interface VehicleProfileSpec {
  length: number;
  width: number;
  waistHeight: number;
  roofHeight: number;
  noseHeight: number;
  tailHeight: number;
  clearance: number;
  wheelRadius: number;
  cabinFrontZ: number;
  cabinPeakZ: number;
  cabinRearZ: number;
  isOpenRoadster: boolean;
}

function resolveProfileSpec(
  bodyStyle: string,
  archetype?: BrandFlagshipConfig['archetype']
): VehicleProfileSpec {
  const s = (archetype || bodyStyle).toLowerCase();

  if (s.includes('roadster')) {
    return {
      length: 4.56,
      width: 1.94,
      waistHeight: 0.74,
      roofHeight: 1.08,
      noseHeight: 0.56,
      tailHeight: 0.82,
      clearance: 0.14,
      wheelRadius: 0.35,
      cabinFrontZ: 0.75,
      cabinPeakZ: -0.1,
      cabinRearZ: -1.15,
      isOpenRoadster: true,
    };
  }
  if (s.includes('coupe') && !s.includes('suv')) {
    return {
      length: 5.02,
      width: 2.02,
      waistHeight: 0.84,
      roofHeight: 1.36,
      noseHeight: 0.68,
      tailHeight: 0.9,
      clearance: 0.16,
      wheelRadius: 0.38,
      cabinFrontZ: 0.85,
      cabinPeakZ: -0.15,
      cabinRearZ: -1.65,
      isOpenRoadster: false,
    };
  }
  if (s.includes('sedan') || s.includes('gt') || s.includes('limousine')) {
    return {
      length: 4.92,
      width: 1.96,
      waistHeight: 0.78,
      roofHeight: 1.3,
      noseHeight: 0.58,
      tailHeight: 0.86,
      clearance: 0.15,
      wheelRadius: 0.36,
      cabinFrontZ: 0.98,
      cabinPeakZ: -0.05,
      cabinRearZ: -1.68,
      isOpenRoadster: false,
    };
  }
  if (s.includes('coupe-suv') || (s.includes('coupe') && s.includes('suv'))) {
    return {
      length: 4.76,
      width: 1.96,
      waistHeight: 0.9,
      roofHeight: 1.54,
      noseHeight: 0.74,
      tailHeight: 1.02,
      clearance: 0.2,
      wheelRadius: 0.39,
      cabinFrontZ: 0.95,
      cabinPeakZ: 0.05,
      cabinRearZ: -1.7,
      isOpenRoadster: false,
    };
  }
  if (s.includes('hatch') || s.includes('micro') || s.includes('solar') || s.includes('city')) {
    return {
      length: 3.78,
      width: 1.72,
      waistHeight: 0.82,
      roofHeight: 1.48,
      noseHeight: 0.66,
      tailHeight: 0.92,
      clearance: 0.17,
      wheelRadius: 0.32,
      cabinFrontZ: 0.85,
      cabinPeakZ: -0.05,
      cabinRearZ: -1.52,
      isOpenRoadster: false,
    };
  }
  // Flagship SUV / Crossover
  return {
    length: 4.74,
    width: 1.98,
    waistHeight: 0.94,
    roofHeight: 1.62,
    noseHeight: 0.78,
    tailHeight: 1.04,
    clearance: 0.22,
    wheelRadius: 0.4,
    cabinFrontZ: 1.02,
    cabinPeakZ: -0.1,
    cabinRearZ: -1.85,
    isOpenRoadster: false,
  };
}

/**
 * Builds a smooth beveled automotive side-profile monocoque extruded along X
 * (width) and rotated so +Z is nose (headlights) and -Z is tail (lightbar).
 */
function buildBodyMonocoqueGeometry(spec: VehicleProfileSpec): THREE.ExtrudeGeometry {
  const hl = spec.length * 0.5;
  const c = spec.clearance;
  const w = spec.waistHeight;
  const r = spec.roofHeight;

  // Shape coordinates: x = Z along vehicle (+hl = front nose, -hl = rear tail), y = elevation Y
  const shape = new THREE.Shape();
  shape.moveTo(-hl, c + 0.1);
  // Lower rear diffuser ramp -> flat underbody -> front splitter lip
  shape.lineTo(-hl + 0.35, c);
  shape.lineTo(hl - 0.32, c);
  shape.quadraticCurveTo(hl + 0.04, c + 0.04, hl, spec.noseHeight * 0.72);
  // Sculpted front fascia up into low aero hood
  shape.quadraticCurveTo(hl - 0.05, spec.noseHeight + 0.08, hl - 0.58, w - 0.04);
  // Hood flow to A-pillar base
  shape.lineTo(spec.cabinFrontZ + 0.25, w + 0.04);
  // Raked windshield & roofline arch
  shape.bezierCurveTo(
    spec.cabinFrontZ - 0.15,
    r - 0.02,
    spec.cabinPeakZ + 0.35,
    r + 0.04,
    spec.cabinPeakZ - 0.2,
    r
  );
  // Fastback / SUV rear deck swoop to integrated ducktail
  shape.bezierCurveTo(
    spec.cabinRearZ + 0.45,
    r - 0.04,
    spec.cabinRearZ - 0.08,
    spec.tailHeight + 0.16,
    -hl + 0.06,
    spec.tailHeight
  );
  // Sharp vertical Kammback tail down to rear diffuser
  shape.quadraticCurveTo(-hl - 0.04, spec.tailHeight - 0.22, -hl, c + 0.1);

  const depth = spec.width - 0.24;
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.1,
    bevelSegments: 5,
    curveSegments: 24,
  });

  // Center extrusion along Z (which becomes X after rotation), rotate so shape.x -> +Z
  geom.translate(0, 0, -depth * 0.5);
  geom.rotateY(-Math.PI / 2);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Builds a sleek inset glasshouse canopy extruded slightly narrower than the main
 * bodywork for clean shoulder-line reflections and panoramic windscreen curvature.
 */
function buildCanopyGeometry(spec: VehicleProfileSpec): THREE.ExtrudeGeometry {
  const w = spec.waistHeight + 0.02;
  const r = spec.roofHeight + 0.03;

  const shape = new THREE.Shape();
  shape.moveTo(spec.cabinRearZ + 0.08, w + 0.06);
  shape.lineTo(spec.cabinFrontZ + 0.18, w + 0.02);
  shape.bezierCurveTo(
    spec.cabinFrontZ - 0.18,
    r - 0.02,
    spec.cabinPeakZ + 0.3,
    r + 0.04,
    spec.cabinPeakZ - 0.18,
    r + 0.01
  );
  shape.bezierCurveTo(
    spec.cabinRearZ + 0.42,
    r - 0.02,
    spec.cabinRearZ + 0.16,
    w + 0.24,
    spec.cabinRearZ + 0.08,
    w + 0.06
  );

  const depth = spec.width * 0.72;
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 4,
    curveSegments: 20,
  });

  geom.translate(0, 0, -depth * 0.5);
  geom.rotateY(-Math.PI / 2);
  geom.computeVertexNormals();
  return geom;
}

const SPOKE_ANGLES = Array.from({ length: 10 }, (_, i) => (i / 10) * Math.PI * 2);

/**
 * Showroom-grade sculpted procedural PBR electric vehicle geometry.
 * Features curved beveled ExtrudeGeometry monocoque surfacing, procedural carbon-fiber
 * aero trim, multi-spoke forged wheels with cross-drilled brake discs & calipers,
 * quad-square matrix LED headlamps ("Four squares of light."), glowing EV skateboard
 * aero blades, and a continuous razor-sharp rear LED tail blade ("One line, end to end.").
 */
export function ProceduralEV({
  bodyStyle,
  paintColor,
  accentColor,
  archetype,
  wheelSpeed = 0,
  animateMotion = true,
}: ProceduralEVProps) {
  const wheelRefs = useRef<Array<THREE.Group | null>>([]);
  const spec = useMemo(() => resolveProfileSpec(bodyStyle, archetype), [bodyStyle, archetype]);
  const textures = useMemo(() => getProceduralPbrTextures(), []);

  const bodyGeometry = useMemo(() => buildBodyMonocoqueGeometry(spec), [spec]);
  const canopyGeometry = useMemo(() => buildCanopyGeometry(spec), [spec]);

  const wheelPositions = useMemo<[number, number, number][]>(() => {
    const halfTrack = spec.width * 0.47;
    const wheelbaseHalf = spec.length * 0.305;
    return [
      [-halfTrack, spec.wheelRadius, wheelbaseHalf],
      [halfTrack, spec.wheelRadius, wheelbaseHalf],
      [-halfTrack, spec.wheelRadius, -wheelbaseHalf],
      [halfTrack, spec.wheelRadius, -wheelbaseHalf],
    ];
  }, [spec]);

  useFrame((_state, delta) => {
    if (!animateMotion || wheelSpeed === 0) return;
    const spin = delta * wheelSpeed;
    for (const wheel of wheelRefs.current) {
      if (wheel) {
        wheel.rotation.x += spin;
      }
    }
  });

  const frontZ = spec.length * 0.5 + 0.05;
  const rearZ = -spec.length * 0.5 - 0.05;
  const headlightY = spec.noseHeight * 0.88;
  const taillightY = spec.tailHeight - 0.06;

  return (
    <group name="SculptedProceduralEV">
      {/* Main curved metallic clearcoat monocoque bodywork */}
      <mesh geometry={bodyGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={paintColor}
          metalness={0.58}
          roughness={0.22}
          clearcoat={1.0}
          clearcoatRoughness={0.06}
          envMapIntensity={1.85}
        />
      </mesh>

      {/* Smoked panoramic glasshouse canopy */}
      <mesh geometry={canopyGeometry} castShadow>
        <meshPhysicalMaterial
          color="#060b14"
          metalness={0.32}
          roughness={0.04}
          clearcoat={1.0}
          clearcoatRoughness={0.03}
          envMapIntensity={2.1}
        />
      </mesh>

      {/* Sculpted muscular rear fender haunches */}
      {[-1, 1].map((side) => (
        <mesh
          key={`haunch-${side}`}
          position={[side * (spec.width * 0.44), spec.waistHeight * 0.72, -spec.length * 0.24]}
          scale={[0.38, 0.42, 1.35]}
          castShadow
        >
          <sphereGeometry args={[0.62, 18, 14]} />
          <meshPhysicalMaterial
            color={paintColor}
            metalness={0.74}
            roughness={0.18}
            clearcoat={1.0}
            clearcoatRoughness={0.07}
          />
        </mesh>
      ))}

      {/* Sculpted carbon-fiber lower aero kit: front splitter, side skirts, Venturi rear diffuser */}
      <mesh position={[0, spec.clearance + 0.02, frontZ - 0.14]} castShadow>
        <boxGeometry args={[spec.width * 0.94, 0.07, 0.36]} />
        <meshStandardMaterial
          map={textures.carbonMap}
          bumpMap={textures.carbonBump}
          bumpScale={0.015}
          roughness={0.36}
          metalness={0.42}
        />
      </mesh>

      {[-1, 1].map((side) => (
        <group key={`aero-flank-${side}`}>
          {/* Carbon side skirt blade */}
          <mesh position={[side * (spec.width * 0.505), spec.clearance + 0.06, 0]} castShadow>
            <boxGeometry args={[0.07, 0.1, spec.length * 0.52]} />
            <meshStandardMaterial
              map={textures.carbonMap}
              bumpMap={textures.carbonBump}
              bumpScale={0.015}
              roughness={0.34}
              metalness={0.45}
            />
          </mesh>

          {/* Illuminated EV skateboard / electric drive accent blade (Chapter 2 close-up hardware!) */}
          <mesh position={[side * (spec.width * 0.518), spec.clearance + 0.12, 0]}>
            <boxGeometry args={[0.032, 0.036, spec.length * 0.48]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={2.1}
              toneMapped={false}
            />
          </mesh>

          {/* Recessed side electric battery-cooling fin array */}
          {[-0.55, -0.2, 0.15, 0.5].map((zOff, fi) => (
            <mesh
              key={`fin-${fi}`}
              position={[side * (spec.width * 0.506), spec.clearance + 0.25, zOff]}
              rotation={[0, 0, side * 0.18]}
            >
              <boxGeometry args={[0.04, 0.16, 0.22]} />
              <meshStandardMaterial color="#101827" roughness={0.32} metalness={0.78} />
            </mesh>
          ))}

          {/* Sculpted aerodynamic wing mirror */}
          <mesh
            position={[
              side * (spec.width * 0.54),
              spec.waistHeight + 0.14,
              spec.cabinFrontZ + 0.02,
            ]}
          >
            <boxGeometry args={[0.16, 0.08, 0.22]} />
            <meshPhysicalMaterial
              color={paintColor}
              metalness={0.74}
              roughness={0.18}
              clearcoat={1}
            />
          </mesh>
        </group>
      ))}

      {/* Carbon Venturi Rear Diffuser + vertical aero strakes */}
      <group position={[0, spec.clearance + 0.1, rearZ + 0.12]}>
        <mesh>
          <boxGeometry args={[spec.width * 0.88, 0.2, 0.24]} />
          <meshStandardMaterial
            map={textures.carbonMap}
            bumpMap={textures.carbonBump}
            bumpScale={0.018}
            roughness={0.34}
            metalness={0.44}
          />
        </mesh>
        {[-0.58, -0.29, 0, 0.29, 0.58].map((xFin) => (
          <mesh key={`vfin-${xFin}`} position={[xFin, -0.02, -0.11]}>
            <boxGeometry args={[0.03, 0.18, 0.12]} />
            <meshStandardMaterial color="#121824" roughness={0.3} metalness={0.65} />
          </mesh>
        ))}
      </group>

      {/* FRONT HEADLIGHT OPTICS — "Four squares of light." (4 crisp separated matrix cubes per side!) */}
      {[-1, 1].map((side) => (
        <group
          key={`headlamp-${side}`}
          position={[side * (spec.width * 0.34), headlightY, frontZ + 0.01]}
        >
          {/* Dark recessed carbon headlamp housing */}
          <mesh position={[0, 0, -0.03]}>
            <boxGeometry args={[0.48, 0.16, 0.08]} />
            <meshStandardMaterial color="#05080f" roughness={0.18} metalness={0.6} />
          </mesh>
          {/* Four distinctly separated glowing square crystal-LED matrix cubes */}
          {[-0.17, -0.058, 0.058, 0.17].map((dx, sqIdx) => (
            <mesh key={`sq-${sqIdx}`} position={[dx, 0, 0.024]}>
              <boxGeometry args={[0.052, 0.052, 0.03]} />
              <meshStandardMaterial
                color="#ffffff"
                emissive="#e0f7ff"
                emissiveIntensity={3.2}
                toneMapped={false}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Subtle thin front signature nose DRL bridge */}
      <mesh position={[0, headlightY + 0.09, frontZ + 0.005]}>
        <boxGeometry args={[spec.width * 0.8, 0.022, 0.02]} />
        <meshStandardMaterial
          color="#e0f2fe"
          emissive={accentColor}
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>

      {/* REAR TAILLIGHT — "One line, end to end." (continuous HDR crimson blade) */}
      <group position={[0, taillightY, rearZ - 0.01]}>
        <mesh position={[0, 0, 0.03]}>
          <boxGeometry args={[spec.width * 0.92, 0.12, 0.08]} />
          <meshStandardMaterial color="#05070d" roughness={0.14} metalness={0.7} />
        </mesh>
        <mesh position={[0, 0, -0.015]}>
          <boxGeometry args={[spec.width * 0.9, 0.042, 0.028]} />
          <meshStandardMaterial
            color="#ff304f"
            emissive="#ff1236"
            emissiveIntensity={3.9}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* 4 Multi-Spoke Forged Alloy Wheels with Cross-Drilled Brake Discs & Painted Calipers */}
      {wheelPositions.map((pos, idx) => {
        const isLeft = pos[0] < 0;
        const sideSign = isLeft ? -1 : 1;
        return (
          <group key={`wheel-hub-${idx}`} position={pos}>
            {/* Stationary painted monoblock brake caliper */}
            <mesh
              position={[sideSign * 0.05, 0.04, idx < 2 ? -spec.wheelRadius * 0.42 : spec.wheelRadius * 0.42]}
            >
              <boxGeometry args={[0.12, 0.19, 0.13]} />
              <meshStandardMaterial
                color={accentColor}
                roughness={0.28}
                metalness={0.62}
                emissive={accentColor}
                emissiveIntensity={0.35}
              />
            </mesh>

            {/* Spinning tire, forged rim, 10 radial spokes & cross-drilled brake rotor */}
            <group
              ref={(el) => {
                wheelRefs.current[idx] = el;
              }}
            >
              {/* Low-profile tire */}
              <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[spec.wheelRadius, spec.wheelRadius, 0.28, 36]} />
                <meshStandardMaterial color="#0e1118" roughness={0.84} metalness={0.12} />
              </mesh>
              {/* Outer forged alloy barrel lip */}
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry
                  args={[spec.wheelRadius * 0.72, spec.wheelRadius * 0.72, 0.292, 32]}
                />
                <meshStandardMaterial color="#18202e" roughness={0.24} metalness={0.92} />
              </mesh>
              {/* Cross-drilled metallic brake rotor */}
              <mesh position={[sideSign * 0.06, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry
                  args={[spec.wheelRadius * 0.56, spec.wheelRadius * 0.56, 0.04, 24]}
                />
                <meshStandardMaterial
                  map={textures.brakeDiscMap}
                  roughness={0.32}
                  metalness={0.88}
                />
              </mesh>
              {/* 10 Forged radial alloy spokes */}
              {SPOKE_ANGLES.map((angle, sIdx) => (
                <mesh
                  key={`spoke-${sIdx}`}
                  position={[
                    sideSign * 0.135,
                    Math.sin(angle) * spec.wheelRadius * 0.34,
                    Math.cos(angle) * spec.wheelRadius * 0.34,
                  ]}
                  rotation={[angle, 0, 0]}
                >
                  <boxGeometry args={[0.025, 0.032, spec.wheelRadius * 0.64]} />
                  <meshStandardMaterial color="#cbd5e1" roughness={0.2} metalness={0.94} />
                </mesh>
              ))}
              {/* Center lock cap */}
              <mesh position={[sideSign * 0.145, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.075, 0.075, 0.03, 18]} />
                <meshStandardMaterial
                  color={accentColor}
                  emissive={accentColor}
                  emissiveIntensity={1.1}
                />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}
