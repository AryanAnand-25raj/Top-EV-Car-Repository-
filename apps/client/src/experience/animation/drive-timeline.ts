import { vehicleShape } from '../models/coachwork.js';
import type { VehicleDTO } from '@top-ev/shared';
import { DETAIL_PHASE_END, DETAIL_PHASE_START, getActiveDetailChapter } from '../chapters/detail-chapters.js';

export type ExperienceStage =
  | 'hero-tunnel'
  | 'detail-chapters'
  | 'tunnel-departure'
  | 'exterior-transition'
  | 'sea-road-topdown'
  | 'dealership-approach'
  | 'dealership-door';

export type Vec3 = [number, number, number];

export interface TimelineFrame {
  progress: number;
  stage: ExperienceStage;
  stageLabel: string;
  cameraPosition: Vec3;
  cameraTarget: Vec3;
  fov: number;
  vehicleZ: number;
  doorOpenFactor: number;
  tunnelVisible: boolean;
  seaRoadVisible: boolean;
  showroomHandoffReady: boolean;
  skyColor: string;
  fogNear: number;
  fogFar: number;
}

export const STAGE_NAV_POINTS: ReadonlyArray<{
  stage: ExperienceStage;
  label: string;
  progress: number;
}> = [
  { stage: 'hero-tunnel', label: 'Tunnel', progress: 0.02 },
  { stage: 'detail-chapters', label: 'Details', progress: 0.19 },
  { stage: 'tunnel-departure', label: 'Launch', progress: 0.67 },
  { stage: 'sea-road-topdown', label: 'Sea Road', progress: 0.85 },
  { stage: 'dealership-door', label: 'Dealer', progress: 0.99 },
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(edge1 - edge0, 1e-6)));
  return t * t * (3 - 2 * t);
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [lerpNum(a[0], b[0], t), lerpNum(a[1], b[1], t), lerpNum(a[2], b[2], t)];
}

interface KeyframePose {
  p: number;
  camPos: Vec3;
  camTarget: Vec3;
  fov: number;
  vehicleZ: number;
}

/**
 * Evaluates a continuous, discontinuity-free camera and vehicle trajectory:
 * - Hero (0.00 -> 0.14): Low front-3/4 flooded tunnel reveal (headlights facing -Z)
 * - Detail Chapters (0.14 -> 0.62): Sweeps around from quad-LED headlights -> EV side
 *   skateboard -> continuous rear tail blade
 * - Tunnel Departure (0.62 -> 0.72): Launches directly out of rear chase camera toward -Z portal
 * - Exterior Transition (0.72 -> 0.80): Emerges onto open-ocean coastal causeway
 * - Top-Down Sea Road (0.80 -> 0.90): High overhead crane shot over ocean causeway
 * - Dealership Approach & Door (0.90 -> 1.00): Swoops down to sliding glass dealership doors
 */
export function evaluateExperienceTimeline(rawProgress: number, vehicle: VehicleDTO): TimelineFrame {
  const p = Math.max(0, Math.min(1, Number.isFinite(rawProgress) ? rawProgress : 0));

  const car = vehicleShape(vehicle.slug, vehicle.bodyStyle);
  const front = car.length / 2;
  const lamp = car.nose - 0.13;
  const firstChapterPos: Vec3 = [1.28, lamp + 0.38, -front - 1.24];
  const firstChapterTarget: Vec3 = [car.width * 0.33, lamp, -front];
  const lastChapterPos: Vec3 = [0.19, car.belt + 0.08, front + 1.82];
  const lastChapterTarget: Vec3 = [0, car.belt - 0.17, front];
  const size = Math.max(0.76, car.length / 4.95);
  const keyframes: KeyframePose[] = [
    // 0.00: Dramatic low front-3/4 hero reveal inside flooded tunnel
    {
      p: 0.0,
      camPos: [4.58 * size, 1.18, -4.95 * size],
      camTarget: [0, car.height * 0.55, -0.2],
      fov: 34,
      vehicleZ: 0,
    },
    // 0.14: Chapter 1 Headlights close-up
    { p: DETAIL_PHASE_START, camPos: firstChapterPos, camTarget: firstChapterTarget, fov: 35, vehicleZ: 0 },
    // 0.62: Chapter 3 Taillight close-up (dead behind car, aligned for forward launch!)
    { p: DETAIL_PHASE_END, camPos: lastChapterPos, camTarget: lastChapterTarget, fov: 35, vehicleZ: 0 },
    // 0.72: Tunnel departure chase cam accelerating toward exit portal (-Z)
    { p: 0.72, camPos: [0.35, 1.85, -11.0], camTarget: [0, 0.9, -24], fov: 44, vehicleZ: -19 },
    // 0.80: Exterior transition emerging onto coastal causeway
    { p: 0.8, camPos: [3.8, 5.2, -44], camTarget: [0, 0.8, -56], fov: 46, vehicleZ: -54 },
    // 0.86: Iconic top-down sea-road crane shot straight over ocean causeway
    { p: 0.86, camPos: [0, 21.5, -78.8], camTarget: [0, 0.5, -80], fov: 40, vehicleZ: -80 },
    // 0.94: Dealership approach swooping down toward glass pavilion
    { p: 0.94, camPos: [3.3, 3.45, -102], camTarget: [0, 1.1, -115], fov: 40, vehicleZ: -112 },
    // 1.00: Dealership-door stop with glass doors sliding open ahead
    { p: 1.0, camPos: [1.8, 2.15, -115.7], camTarget: [0, 1.26, -126], fov: 41, vehicleZ: -124.2 },
  ];

  let cameraPosition: Vec3;
  let cameraTarget: Vec3;
  let fov: number;
  let vehicleZ: number;

  if (p >= DETAIL_PHASE_START && p < DETAIL_PHASE_END) {
    const active = getActiveDetailChapter(vehicle, p);
    // Travel along an arc around the car, keeping the lens clear of the body.
    const positions: Vec3[] = [firstChapterPos, [3.48 * size, 0.86, -0.25], lastChapterPos];
    const targets: Vec3[] = [firstChapterTarget, [car.width / 2, 0.46, 0], lastChapterTarget];
    const i = Math.min(2, Math.max(0, active.chapterIndex));
    const j = Math.min(2, i + 1);
    const t = smoothstep(0.38, 1, active.localProgress);
    const from = positions[i],
      to = positions[j];
    const angle = (pt: Vec3) => Math.atan2(pt[2], pt[0]);
    const theta = lerpNum(angle(from), angle(to), t);
    const radius = lerpNum(Math.hypot(from[0], from[2]), Math.hypot(to[0], to[2]), t);
    const drift = Math.sin(Math.PI * active.localProgress) ** 2;
    cameraPosition = [
      Math.cos(theta) * radius,
      lerpNum(from[1], to[1], t) + 0.22 * drift,
      Math.sin(theta) * radius,
    ];
    cameraTarget = lerpVec3(targets[i], targets[j], t);
    fov = 35 - 3 * drift;
    vehicleZ = 0;
  } else {
    let segIdx = keyframes.length - 2;
    for (let i = 0; i < keyframes.length - 1; i++) {
      if (p >= keyframes[i].p && p <= keyframes[i + 1].p) {
        segIdx = i;
        break;
      }
    }
    const k0 = keyframes[segIdx];
    const k1 = keyframes[segIdx + 1];
    const t = smoothstep(k0.p, k1.p, p);
    cameraPosition = lerpVec3(k0.camPos, k1.camPos, t);
    cameraTarget = lerpVec3(k0.camTarget, k1.camTarget, t);
    fov = lerpNum(k0.fov, k1.fov, t);
    vehicleZ = lerpNum(k0.vehicleZ, k1.vehicleZ, t);
    if (p >= DETAIL_PHASE_END) {
      // Continuous acceleration, cruise and braking. Preserve each shot's camera offset.
      const s = (p - DETAIL_PHASE_END) / (1 - DETAIL_PHASE_END);
      const travel = -124.2 * s * s * (3 - 2 * s);
      cameraPosition[2] += travel - vehicleZ;
      cameraTarget[2] += travel - vehicleZ;
      vehicleZ = travel;
    }
  }

  let stage: ExperienceStage = 'hero-tunnel';
  let stageLabel = 'Flooded Tunnel';
  if (p >= 0.96) {
    stage = 'dealership-door';
    stageLabel = 'Dealership Door';
  } else if (p >= 0.9) {
    stage = 'dealership-approach';
    stageLabel = 'Dealership Approach';
  } else if (p >= 0.8) {
    stage = 'sea-road-topdown';
    stageLabel = 'Sea Road · Top Down';
  } else if (p >= 0.72) {
    stage = 'exterior-transition';
    stageLabel = 'Coastal Exit';
  } else if (p >= DETAIL_PHASE_END) {
    stage = 'tunnel-departure';
    stageLabel = 'Tunnel Launch';
  } else if (p >= DETAIL_PHASE_START) {
    stage = 'detail-chapters';
    stageLabel = 'Detail Chapters';
  }

  const exteriorBlend = smoothstep(0.68, 0.78, p);
  const doorOpenFactor = smoothstep(0.93, 0.995, p);
  const skyColor = `rgb(${Math.round(4 + 62 * exteriorBlend)},${Math.round(7 + 95 * exteriorBlend)},${Math.round(14 + 114 * exteriorBlend)})`;

  return {
    progress: p,
    stage,
    stageLabel,
    cameraPosition,
    cameraTarget,
    fov,
    vehicleZ,
    doorOpenFactor,
    tunnelVisible: p < 0.82,
    seaRoadVisible: p >= 0.58,
    showroomHandoffReady: p >= 0.95,
    skyColor,
    fogNear: lerpNum(14, 24, exteriorBlend),
    fogFar: lerpNum(58, 138, exteriorBlend),
  };
}
