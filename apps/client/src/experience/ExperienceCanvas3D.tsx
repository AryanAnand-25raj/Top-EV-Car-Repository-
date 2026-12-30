import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { BrandDTO, ExperienceProfileDTO, ModelAssetDTO, VehicleDTO } from '@top-ev/shared';
import { CanvasRoot, type QualityTier } from './CanvasRoot.js';
import { EnvironmentRig } from './EnvironmentRig.js';
import { PostEffects } from './PostEffects.js';
import { HeroTunnelScene } from './scenes/HeroTunnelScene.js';
import { SeaRoadScene } from './scenes/SeaRoadScene.js';
import { VehicleModelSlot } from './models/VehicleModelSlot.js';
import {
  evaluateExperienceTimeline,
  type TimelineFrame,
} from './animation/drive-timeline.js';

function DriveCameraRig({
  progressRef,
  vehicle,
  reducedMotion,
}: {
  progressRef: React.MutableRefObject<number>;
  vehicle: VehicleDTO;
  reducedMotion: boolean;
}) {
  const currentTarget = useMemo(() => new THREE.Vector3(0, 0.68, -0.35), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(0, 0.68, -0.35), []);
  const desiredPos = useMemo(() => new THREE.Vector3(4.1, 1.38, -5.6), []);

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

/**
 * Slides each newly shifted EV forward into place with a realistic suspension
 * brake-dip pitch settle so changing gears feels like the car just braked into position.
 */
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
  const brakePitchRef = useRef<number>(0);

  useEffect(() => {
    if (reducedMotion) {
      shiftOffsetZRef.current = 0;
      brakePitchRef.current = 0;
      return;
    }
    // Slide in from +Z (rear) toward 0 so the car brakes right into the hero spotlight
    shiftOffsetZRef.current = 4.6;
    brakePitchRef.current = -0.045;
  }, [vehicleKey, reducedMotion]);

  useFrame((_state, delta) => {
    if (!groupRef.current) return;
    const frame = evaluateExperienceTimeline(progressRef.current, vehicle);
    const dt = Math.min(delta, 0.05);
    shiftOffsetZRef.current = THREE.MathUtils.lerp(
      shiftOffsetZRef.current,
      0,
      reducedMotion ? 1 : Math.min(1, dt * 7.2)
    );
    brakePitchRef.current = THREE.MathUtils.lerp(
      brakePitchRef.current,
      0,
      reducedMotion ? 1 : Math.min(1, dt * 5.2)
    );
    groupRef.current.position.z = frame.vehicleZ + shiftOffsetZRef.current;
    // Vehicle faces -Z (headlights toward camera at hero start and forward down tunnel)
    groupRef.current.rotation.y = Math.PI;
    groupRef.current.rotation.x = brakePitchRef.current;
  });

  return <group ref={groupRef}>{children}</group>;
}

export interface ExperienceCanvas3DProps {
  qualityTier: QualityTier;
  frame: TimelineFrame;
  vehicle: VehicleDTO;
  brand: BrandDTO;
  modelAsset: ModelAssetDTO | null;
  profile: ExperienceProfileDTO;
  vehicleKey: string;
  progressRef: React.MutableRefObject<number>;
  progress: number;
  reducedMotion: boolean;
}

export function ExperienceCanvas3D({
  qualityTier,
  frame,
  vehicle,
  brand,
  modelAsset,
  profile,
  vehicleKey,
  progressRef,
  progress,
  reducedMotion,
}: ExperienceCanvas3DProps) {
  return (
    <CanvasRoot qualityTier={qualityTier} cameraPosition={[4.1, 1.38, -5.6]} cameraFov={38}>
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
        doorOpenFactor={frame.doorOpenFactor}
        animateMotion={!reducedMotion}
        visible={frame.seaRoadVisible}
      />
      <DrivingVehicleRig
        vehicleKey={vehicleKey}
        progressRef={progressRef}
        vehicle={vehicle}
        reducedMotion={reducedMotion}
      >
        <VehicleModelSlot
          vehicle={vehicle}
          brand={brand}
          modelAsset={modelAsset}
          accentColor={profile.transitionColor}
          wheelSpeed={reducedMotion ? 0 : 1.15 + progress * 6.0}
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
  );
}
