import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { useCatalog } from '../context/CatalogContext.js';
import { CanvasRoot, detectQualityTier } from '../experience/CanvasRoot.js';
import { EnvironmentRig } from '../experience/EnvironmentRig.js';
import { PostEffects } from '../experience/PostEffects.js';
import { HeroTunnelScene } from '../experience/scenes/HeroTunnelScene.js';
import { VehicleModelSlot } from '../experience/models/VehicleModelSlot.js';
import { useExperienceScroll } from '../experience/animation/useExperienceScroll.js';
import { GearSelector } from '../components/gear-selector/GearSelector.js';
import { SpeedStreaks } from '../components/gear-selector/SpeedStreaks.js';
import { SpeedometerHud } from '../components/speedometer/SpeedometerHud.js';
import { LetterRiseTitle } from '../components/speedometer/LetterRiseTitle.js';

function ScrollCameraRig({
  progressRef,
  reducedMotion,
}: {
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const targetVec = useMemo(() => new THREE.Vector3(0, 0.72, 0), []);
  const desiredPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const p = progressRef.current;
    const angle = 0.65 + p * 1.45;
    const radius = 6.2 - p * 1.1;
    const elevation = 1.45 + Math.sin(p * Math.PI) * 0.85;

    desiredPos.set(Math.sin(angle) * radius, elevation, Math.cos(angle) * radius);
    const factor = reducedMotion ? 1 : Math.min(1, delta * 5.5);
    state.camera.position.lerp(desiredPos, factor);
    state.camera.lookAt(targetVec);
  });

  return null;
}

function EnteringVehicleRig({
  vehicleKey,
  reducedMotion,
  children,
}: {
  vehicleKey: string;
  reducedMotion: boolean;
  children: React.ReactNode;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const offsetZRef = useRef<number>(0);

  useEffect(() => {
    offsetZRef.current = reducedMotion ? 0 : -4.2;
    if (groupRef.current) {
      groupRef.current.position.z = offsetZRef.current;
    }
  }, [vehicleKey, reducedMotion]);

  useFrame((_state, delta) => {
    if (!groupRef.current) return;
    offsetZRef.current = THREE.MathUtils.lerp(
      offsetZRef.current,
      0,
      reducedMotion ? 1 : Math.min(1, delta * 6.5)
    );
    groupRef.current.position.z = offsetZRef.current;
  });

  return <group ref={groupRef}>{children}</group>;
}

export function ExperiencePage() {
  const {
    activeEntry,
    featured,
    activeGearSlot,
    setActiveGearSlot,
    assignVehicleToGearSlot,
    reducedMotion,
    vehicles,
  } = useCatalog();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const qualityTier = useMemo(() => detectQualityTier(), []);
  const { progressRef, progress } = useExperienceScroll(trackRef, reducedMotion);

  if (!activeEntry) {
    return null;
  }

  const { vehicle, brand, modelAsset, profile } = activeEntry;

  return (
    <div
      ref={trackRef}
      style={{
        position: 'relative',
        height: '520vh',
      }}
      aria-label="Interactive 3D EV scroll experience"
    >
      <section
        style={{
          position: 'sticky',
          top: 'var(--header-height)',
          height: 'calc(100vh - var(--header-height))',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', inset: 0 }}>
          <CanvasRoot qualityTier={qualityTier} cameraPosition={[3.9, 1.45, 5.9]} cameraFov={38}>
            <color attach="background" args={['#04070e']} />
            <fog attach="fog" args={['#04070e', 14, 58]} />
            <EnvironmentRig accentColor={profile.transitionColor} />
            <HeroTunnelScene
              accentColor={profile.transitionColor}
              qualityTier={qualityTier}
              animateMotion={!reducedMotion}
            />
            <EnteringVehicleRig
              vehicleKey={`${activeGearSlot}-${vehicle.slug}`}
              reducedMotion={reducedMotion}
            >
              <VehicleModelSlot
                vehicle={vehicle}
                brand={brand}
                modelAsset={modelAsset}
                accentColor={profile.transitionColor}
                wheelSpeed={reducedMotion ? 0 : 1.15 + progress * 3.5}
                animateMotion={!reducedMotion}
              />
            </EnteringVehicleRig>
            <ScrollCameraRig progressRef={progressRef} reducedMotion={reducedMotion} />
            <PostEffects qualityTier={qualityTier} reducedMotion={reducedMotion} />
          </CanvasRoot>
        </div>

        {/* Exactly 3 speed streaks in entering vehicle color with 0.08s stagger */}
        <SpeedStreaks
          triggerKey={`${activeGearSlot}-${vehicle.slug}`}
          color={profile.transitionColor}
          reducedMotion={reducedMotion}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 20,
            pointerEvents: 'none',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: 'clamp(20px, 3vw, 40px)',
          }}
        >
          <div style={{ maxWidth: 560, pointerEvents: 'auto' }}>
            <p className="eyebrow">
              {brand.name} · Gear {activeEntry.gearSlot} of 6 · Progress {Math.round(progress * 100)}%
            </p>
            <LetterRiseTitle text={vehicle.name} reducedMotion={reducedMotion} />
            <p className="lead-copy" style={{ fontSize: '0.96rem' }}>
              {vehicle.legacyDetails.rangeSummary
                ? `${vehicle.bodyStyle} · ${vehicle.legacyDetails.rangeSummary}`
                : vehicle.bodyStyle}
            </p>
            <p className="specs-disclaimer">{MANDATORY_DISCLAIMERS.specifications}</p>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 16,
              pointerEvents: 'auto',
            }}
          >
            <GearSelector
              featured={featured}
              allVehicles={vehicles}
              activeSlot={activeGearSlot}
              onSelectSlot={setActiveGearSlot}
              onAssignVehicle={assignVehicleToGearSlot}
              accentColor={profile.transitionColor}
              reducedMotion={reducedMotion}
            />

            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, flexWrap: 'wrap' }}>
              <SpeedometerHud progress={progress} accentColor={profile.transitionColor} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Link to={`/vehicle/${vehicle.slug}`} className="btn-primary">
                  Spec Sheet
                </Link>
                <Link to="/catalog" className="btn-secondary">
                  All {vehicles.length} EVs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
