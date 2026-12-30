import { useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { VehicleDTO } from '@top-ev/shared';
import { ArrowRight } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext.js';
import { CanvasRoot, detectQualityTier } from '../experience/CanvasRoot.js';
import { EnvironmentRig } from '../experience/EnvironmentRig.js';
import { PostEffects } from '../experience/PostEffects.js';
import { HeroTunnelScene } from '../experience/scenes/HeroTunnelScene.js';
import { SeaRoadScene } from '../experience/scenes/SeaRoadScene.js';
import { VehicleModelSlot } from '../experience/models/VehicleModelSlot.js';
import { useExperienceScroll } from '../experience/animation/useExperienceScroll.js';
import {
  evaluateExperienceTimeline,
  STAGE_NAV_POINTS,
} from '../experience/animation/drive-timeline.js';
import { GearSelector } from '../components/gear-selector/GearSelector.js';
import { SpeedStreaks } from '../components/gear-selector/SpeedStreaks.js';
import { SpeedometerHud } from '../components/speedometer/SpeedometerHud.js';
import { LetterRiseTitle } from '../components/speedometer/LetterRiseTitle.js';
import { DetailChapterOverlay } from '../components/chapters/DetailChapterOverlay.js';

function DriveCameraRig({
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
    const frame = evaluateExperienceTimeline(progressRef.current, vehicle);
    desiredPos.set(
      frame.cameraPosition[0],
      frame.cameraPosition[1],
      frame.cameraPosition[2]
    );
    desiredTarget.set(
      frame.cameraTarget[0],
      frame.cameraTarget[1],
      frame.cameraTarget[2]
    );

    const factor = reducedMotion ? 1 : Math.min(1, delta * 5.2);
    state.camera.position.lerp(desiredPos, factor);
    currentTarget.lerp(desiredTarget, factor);
    state.camera.lookAt(currentTarget);

    if (state.camera instanceof THREE.PerspectiveCamera) {
      const nextFov = THREE.MathUtils.lerp(state.camera.fov, frame.fov, factor);
      if (Math.abs(nextFov - state.camera.fov) > 0.05) {
        state.camera.fov = nextFov;
        state.camera.updateProjectionMatrix();
      }
    }
  });

  return null;
}

function DrivingVehicleRig({
  vehicleKey,
  progressRef,
  vehicle,
  reducedMotion,
  children,
}: {
  vehicleKey: string;
  progressRef: React.MutableRefObject<number>;
  vehicle: VehicleDTO;
  reducedMotion: boolean;
  children: React.ReactNode;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const shiftOffsetZRef = useRef<number>(0);

  useEffect(() => {
    shiftOffsetZRef.current = reducedMotion ? 0 : -4.2;
  }, [vehicleKey, reducedMotion]);

  useFrame((_state, delta) => {
    if (!groupRef.current) return;
    const frame = evaluateExperienceTimeline(progressRef.current, vehicle);
    shiftOffsetZRef.current = THREE.MathUtils.lerp(
      shiftOffsetZRef.current,
      0,
      reducedMotion ? 1 : Math.min(1, delta * 6.5)
    );
    groupRef.current.position.z = frame.vehicleZ + shiftOffsetZRef.current;
    // Vehicle faces -Z when driving forward out of the tunnel toward the dealership
    groupRef.current.rotation.y = Math.PI;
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
  const navigate = useNavigate();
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
  const frame = evaluateExperienceTimeline(progress, vehicle);

  return (
    <div
      ref={trackRef}
      style={{
        position: 'relative',
        height: '640vh',
      }}
      aria-label="Interactive 3D EV tunnel, coastal drive, and dealership experience"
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
            <color attach="background" args={[frame.skyColor]} />
            <fog attach="fog" args={[frame.skyColor, frame.fogNear, frame.fogFar]} />
            <EnvironmentRig accentColor={profile.transitionColor} />
            <HeroTunnelScene
              accentColor={profile.transitionColor}
              qualityTier={qualityTier}
              animateMotion={!reducedMotion}
              visible={frame.tunnelVisible}
            />
            <SeaRoadScene
              accentColor={profile.transitionColor}
              qualityTier={qualityTier}
              animateMotion={!reducedMotion}
              visible={frame.seaRoadVisible}
            />
            <DrivingVehicleRig
              vehicleKey={`${activeGearSlot}-${vehicle.slug}`}
              progressRef={progressRef}
              vehicle={vehicle}
              reducedMotion={reducedMotion}
            >
              <VehicleModelSlot
                vehicle={vehicle}
                brand={brand}
                modelAsset={modelAsset}
                accentColor={profile.transitionColor}
                wheelSpeed={reducedMotion ? 0 : 1.15 + progress * 5.2}
                animateMotion={!reducedMotion}
              />
            </DrivingVehicleRig>
            <DriveCameraRig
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
              <p className="eyebrow" data-testid="experience-stage-label">
                {brand.name} · Gear {activeEntry.gearSlot} · {frame.stageLabel}
              </p>
              <LetterRiseTitle text={vehicle.name} reducedMotion={reducedMotion} />
              <p className="lead-copy" style={{ fontSize: '0.94rem', marginTop: 8 }}>
                {vehicle.legacyDetails.rangeSummary
                  ? `${vehicle.bodyStyle} · ${vehicle.legacyDetails.rangeSummary}`
                  : vehicle.bodyStyle}
              </p>

              {/* Stage quick-jump strip for keyboard, mobile & reduced-motion users */}
              <div
                className="chapter-stepper"
                style={{ marginTop: 12 }}
                role="group"
                aria-label="Jump to journey stage"
              >
                {STAGE_NAV_POINTS.map((pt) => (
                  <button
                    key={pt.stage}
                    type="button"
                    className={`chapter-step-pill${frame.stage === pt.stage ? ' active' : ''}`}
                    onClick={() => scrollToProgress(pt.progress)}
                  >
                    {pt.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ pointerEvents: 'auto' }}>
              {frame.showroomHandoffReady ? (
                <aside
                  className="surface-panel"
                  style={{ maxWidth: 380, padding: '18px 20px' }}
                  data-testid="showroom-handoff-card"
                >
                  <p className="eyebrow">Arrived · Dealership Pavilion</p>
                  <h2 className="section-heading" style={{ fontSize: '1.5rem' }}>
                    Step Inside the 3D Showroom
                  </h2>
                  <p className="lead-copy" style={{ fontSize: '0.88rem', marginTop: 8 }}>
                    Inspect featured EVs on rotating turntables with instant in-place spec sheets.
                  </p>
                  <div style={{ marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => navigate('/showroom')}
                    >
                      Enter Showroom
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                    <Link to={`/vehicle/${vehicle.slug}`} className="btn-secondary">
                      Spec Sheet
                    </Link>
                  </div>
                </aside>
              ) : (
                <DetailChapterOverlay
                  vehicle={vehicle}
                  progress={progress}
                  onJumpToProgress={scrollToProgress}
                />
              )}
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
                <Link to="/showroom" className="btn-primary">
                  Showroom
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
