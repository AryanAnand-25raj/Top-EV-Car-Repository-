import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { FeaturedExperienceEntry } from '../../lib/api.js';
import { VehicleModelSlot } from '../models/VehicleModelSlot.js';

export interface ShowroomSceneProps {
  entries: FeaturedExperienceEntry[];
  selectedSlug: string | null;
  onSelectVehicle: (slug: string) => void;
  reducedMotion?: boolean;
}

const SHOWROOM_ARC_POSITIONS: ReadonlyArray<[number, number, number]> = [
  [-8.6, 0, -2.2],
  [-5.2, 0, -5.6],
  [-1.7, 0, -7.2],
  [1.7, 0, -7.2],
  [5.2, 0, -5.6],
  [8.6, 0, -2.2],
];

function ShowroomTurntable({
  entry,
  position,
  isSelected,
  onSelect,
  reducedMotion,
}: {
  entry: FeaturedExperienceEntry;
  position: [number, number, number];
  isSelected: boolean;
  onSelect: (slug: string) => void;
  reducedMotion: boolean;
}) {
  const rotorRef = useRef<THREE.Group | null>(null);
  const accent = entry.profile.transitionColor || entry.brand.theme.accent || '#38bdf8';

  useFrame((_state, delta) => {
    if (!rotorRef.current || reducedMotion) return;
    rotorRef.current.rotation.y += delta * (isSelected ? 0.42 : 0.2);
  });

  return (
    <group position={position} scale={.565}>
      {/* Brushed obsidian rotating turntable plinth */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <cylinderGeometry args={[2.75, 2.9, 0.16, 48]} />
        <meshStandardMaterial color="#111827" roughness={0.32} metalness={0.62} />
      </mesh>

      {/* Emissive perimeter ring */}
      <mesh position={[0, 0.17, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.68, 2.82, 48]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={isSelected ? 2.8 : 1.45}
          toneMapped={false}
        />
      </mesh>

      {/* Rotating vehicle platform */}
      <group
        ref={rotorRef}
        position={[0, 0.16, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(entry.vehicle.slug);
        }}
      >
        <VehicleModelSlot
          vehicle={entry.vehicle}
          brand={entry.brand}
          modelAsset={entry.modelAsset}
          accentColor={accent}
          wheelTravel={0}
          animateMotion={!reducedMotion}
        />
      </group>

      {/* Floating HTML callout + thin vertical connector line */}
      <Html position={[0, 3.98, 0]} center distanceFactor={10} zIndexRange={[20, 0]}>
        <div className="showroom-floating-anchor">
          <button
            type="button"
            className={`showroom-floating-callout${isSelected ? ' selected' : ''}`}
            onClick={() => onSelect(entry.vehicle.slug)}
          >
            <span className="showroom-callout-brand">{entry.brand.name}</span>
            <span className="showroom-callout-name">{entry.vehicle.name}</span>
            <span className="showroom-callout-price">
              {entry.vehicle.legacyDetails.startingPrice || 'Example price'}
            </span>
          </button>
          <span className="showroom-callout-line" aria-hidden="true" />
        </div>
      </Html>
    </group>
  );
}

/**
 * 3D EV Showroom Floor featuring 6 rotating architectural turntables arranged in
 * a sweeping exhibition arc with floating labels, thin vertical connector lines,
 * and smooth interactive camera focus.
 */
export function ShowroomScene({
  entries,
  selectedSlug,
  onSelectVehicle,
  reducedMotion = false,
}: ShowroomSceneProps) {
  const positions = useMemo(
    () =>
      entries.map(
        (_entry, idx) =>
          SHOWROOM_ARC_POSITIONS[idx] ?? [
            (idx - (entries.length - 1) / 2) * 4.5,
            0,
            -5,
          ]
      ),
    [entries]
  );

  return (
    <group name="ShowroomScene">
      <color attach="background" args={['#060911']} />
      <fog attach="fog" args={['#060911', 16, 48]} />

      {/* Polished minimalist showroom gallery floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} receiveShadow>
        <planeGeometry args={[60, 48]} />
        <meshStandardMaterial color="#090e18" roughness={0.28} metalness={0.55} />
      </mesh>

      {/* Architectural rear curved gallery wall */}
      <mesh position={[0, 4.5, -13]}>
        <boxGeometry args={[38, 9, 0.5]} />
        <meshStandardMaterial color="#0d1422" roughness={0.62} metalness={0.32} />
      </mesh>

      {/* Overhead architectural linear light strip */}
      <mesh position={[0, 7.6, -5.5]}>
        <boxGeometry args={[20, 0.12, 0.45]} />
        <meshStandardMaterial
          color="#f8fafc"
          emissive="#e2e8f0"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>

      {entries.map((entry, idx) => (
        <ShowroomTurntable
          key={entry.vehicle.slug}
          entry={entry}
          position={positions[idx]}
          isSelected={selectedSlug === entry.vehicle.slug}
          onSelect={onSelectVehicle}
          reducedMotion={reducedMotion}
        />
      ))}

      <OrbitControls
        enablePan={false}
        minDistance={6}
        maxDistance={18}
        maxPolarAngle={Math.PI / 2.15}
        target={[0, 1.0, -5.2]}
      />
    </group>
  );
}
