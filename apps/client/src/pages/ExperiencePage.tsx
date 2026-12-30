import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { VehicleDTO } from '@top-ev/shared';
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
import { DetailChapterOverlay } from '../components/chapters/DetailChapterOverlay.js';
import { getActiveDetailChapter } from '../experience/chapters/detail-chapters.js';

function ScrollCameraRig({
  progressRef,
  vehicle,
  reducedMotion,
}: {
  progressRef: React.MutableRefObject<number>;
  vehicle: VehicleDTO;
  reducedMotion: boolean;
}) {
  const currentTarget = useMemo(() => new THREE.Vector3(0, 0.72, 0), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(0, 0.72, 0), []);
  const desiredPos = useMemo(() => new THREE.Vector3(3.9, 1.45, 5.9), []);

  useFrame((state, delta) => {
    const p = progressRef.current;
    const chapterState = getActiveDetailChapter(vehicle, p);

    if (chapterState.inDetailPhase && chapterState.chapter) {
      const pos = chapterState.chapter.cameraPosition ?? [3.6, 1.25, 3.6];
      const tgt = chapterState.chapter.cameraTarget ?? [0, 0.7, 0];
      desiredPos.set(pos[0], pos[1], pos[2]);
      desiredTarget.set(tgt[0], tgt[1], tgt[2]);
    } else {
      const angle = 0.65 + p * 1.45;
      const radius = 6.2 - p * 1.1;
      const elevation = 1.45 + Math.sin(p * Math.PI) * 0.85;
      desiredPos.set(Math.sin(angle) * radius, elevation, Math.cos(angle) * radius);
      desiredTarget.set(0, 0.72, 0);
    }

    const factor = reducedMotion ? 1 : Math.min(1, delta * 5.2);
    state.camera.position.lerp(desiredPos, factor);
    currentTarget.lerp(desiredTarget, factor);
    state.camera.lookAt(currentTarget);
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
  const { progressRef, progress, scrollToProgress } = useExperienceScroll(
    trackRef,
    reducedMotion
  );

  if (!activeEntry) {
    return null;
  }

  const { vehicle, brand, modelAsset, profile } = activeEntry;

  return (
    <div
      ref={trackRef}
      style={{
        position: 'relative',
        height: '560vh',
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
            <ScrollCameraRig
              progressRef={progressRef}
              vehicle={vehicle}
              reducedMotion={reducedMotion}
            />
            <PostEffects qualityTier={qualityTier} reducedMotion={reducedMotion} />
          </CanvasRoot>
        </div>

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
            padding: 'clamp(16px, 2.8vw, 36px)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div style={{ maxWidth: 520, pointerEvents: 'auto' }}>
              <p className="eyebrow">
                {brand.name} · Gear {activeEntry.gearSlot} of 6
              </p>
              <LetterRiseTitle text={vehicle.name} reducedMotion={reducedMotion} />
              <p className="lead-copy" style={{ fontSize: '0.94rem', marginTop: 8 }}>
                {vehicle.legacyDetails.rangeSummary
                  ? `${vehicle.bodyStyle} · ${vehicle.legacyDetails.rangeSummary}`
                  : vehicle.bodyStyle}
              </p>
            </div>

            <div style={{ pointerEvents: 'auto' }}>
              <DetailChapterOverlay
                vehicle={vehicle}
                progress={progress}
                onJumpToProgress={scrollToProgress}
              />
            </div>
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
