import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { BrandDTO, ExperienceProfileDTO, ModelAssetDTO, VehicleDTO } from '@top-ev/shared';
import { vehicleShape } from './models/coachwork.js';
import { CanvasRoot, type QualityTier } from './CanvasRoot.js';
import { EnvironmentRig } from './EnvironmentRig.js';
import { PostEffects } from './PostEffects.js';
import { HeroTunnelScene } from './scenes/HeroTunnelScene.js';
import { SeaRoadScene } from './scenes/SeaRoadScene.js';
import { VehicleModelSlot } from './models/VehicleModelSlot.js';
import { evaluateExperienceTimeline, type TimelineFrame } from './animation/drive-timeline.js';

function DriveCameraRig({
  progressRef,
  vehicle,
}: {
  progressRef: React.MutableRefObject<number>;
  vehicle: VehicleDTO;
}) {
  useFrame(({ camera }) => {
    // Lenis already eases the scroll. Sampling the same pose as the car keeps
    // the chase camera attached even during quick stage jumps or reversals.
    const frame = evaluateExperienceTimeline(progressRef.current, vehicle);
    camera.position.set(...frame.cameraPosition);
    camera.lookAt(...frame.cameraTarget);

    if (camera instanceof THREE.PerspectiveCamera) {
      // Preserve horizontal framing on narrow screens without an extreme wide-angle lens.
      const halfAngle = THREE.MathUtils.degToRad(frame.fov / 2);
      const fit = Math.max(1, 1.55 / camera.aspect);
      const nextFov = Math.min(100, 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(halfAngle) * fit)));
      if (Math.abs(nextFov - camera.fov) > 0.05) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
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
    shiftOffsetZRef.current = progressRef.current < 0.14 ? 4.6 : 0.45;
    brakePitchRef.current = -0.045;
  }, [vehicleKey, reducedMotion, progressRef]);

  useFrame((_state, delta) => {
    if (!groupRef.current) return;
    const frame = evaluateExperienceTimeline(progressRef.current, vehicle);
    const dt = Math.min(delta, 0.05);
    shiftOffsetZRef.current = THREE.MathUtils.lerp(
      shiftOffsetZRef.current,
      0,
      reducedMotion ? 1 : 1 - Math.exp(-dt * 8.4)
    );
    brakePitchRef.current = THREE.MathUtils.lerp(
      brakePitchRef.current,
      0,
      reducedMotion ? 1 : 1 - Math.exp(-dt * 6.8)
    );
    groupRef.current.position.y = 0.016 + THREE.MathUtils.smoothstep(-frame.vehicleZ, 36, 42) * 0.034;
    groupRef.current.position.z = frame.vehicleZ + shiftOffsetZRef.current;
    // Vehicle faces -Z (headlights toward camera at hero start and forward down tunnel)
    groupRef.current.rotation.y = Math.PI;
    groupRef.current.rotation.x = brakePitchRef.current;
  });

  return <group ref={groupRef}>{children}</group>;
}

// Illustrative underfloor pack. Depth override reveals only the highlighted modules.
function BatterySection({
  vehicle,
  progress,
  color,
}: {
  vehicle: VehicleDTO;
  progress: number;
  color: string;
}) {
  const spec = vehicleShape(vehicle.slug, vehicle.bodyStyle);
  const amount =
    THREE.MathUtils.smoothstep(progress, 0.3, 0.34) *
    (1 - THREE.MathUtils.smoothstep(progress, 0.392, 0.437));
  if (!amount) return null;
  const span = spec.base - spec.radius * 2.4;
  return (
    <group position={[-spec.width * 0.42, spec.radius * 0.84, 0]} scale={[1, amount, 1]}>
      <mesh renderOrder={50}>
        <boxGeometry args={[0.07, 0.225, span]} />
        <meshBasicMaterial
          transparent
          opacity={amount * 0.93}
          depthTest={false}
          depthWrite={false}
          color="#071421"
        />
      </mesh>
      {Array.from({ length: 16 }, (_, i) => (
        <mesh key={i} position={[-0.05, 0, ((i - 7.5) * span) / 16]} renderOrder={51}>
          <boxGeometry args={[0.05, 0.16, span / 19]} />
          <meshBasicMaterial
            transparent
            opacity={amount * 0.92}
            depthTest={false}
            depthWrite={false}
            color={color}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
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
        <BatterySection vehicle={vehicle} progress={progress} color={profile.transitionColor} />
        <VehicleModelSlot
          vehicle={vehicle}
          brand={brand}
          modelAsset={modelAsset}
          accentColor={profile.transitionColor}
          wheelTravel={-frame.vehicleZ}
          animateMotion={!reducedMotion}
        />
      </DrivingVehicleRig>
      <DriveCameraRig progressRef={progressRef} vehicle={vehicle} />
      <PostEffects qualityTier={qualityTier} reducedMotion={reducedMotion} />
    </CanvasRoot>
  );
}
