import type { VehicleDTO } from '@top-ev/shared';
import {
  DETAIL_PHASE_END,
  DETAIL_PHASE_START,
  getActiveDetailChapter,
  resolveVehicleChapters,
} from '../chapters/detail-chapters.js';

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
  { stage: 'detail-chapters', label: 'Details', progress: 0.24 },
  { stage: 'tunnel-departure', label: 'Departure', progress: 0.67 },
  { stage: 'sea-road-topdown', label: 'Sea Road', progress: 0.85 },
  { stage: 'dealership-door', label: 'Dealership Door', progress: 0.99 },
];

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(edge1 - edge0, 1e-6)));
  return t * t * (3 - 2 * t);
}

function lerpNum(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [
    lerpNum(a[0], b[0], t),
    lerpNum(a[1], b[1], t),
    lerpNum(a[2], b[2], t),
  ];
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
export function evaluateExperienceTimeline(
  rawProgress: number,
  vehicle: VehicleDTO
): TimelineFrame {
  const p = Math.max(0, Math.min(1, Number.isFinite(rawProgress) ? rawProgress : 0));

  const chapters = resolveVehicleChapters(vehicle);
  const firstChapterPos: Vec3 = chapters[0]?.cameraPosition ?? [1.95, 0.92, -4.05];
  const firstChapterTarget: Vec3 = chapters[0]?.cameraTarget ?? [0.18, 0.64, -2.05];

  const lastChapter = chapters[chapters.length - 1];
  const lastChapterPos: Vec3 = lastChapter?.cameraPosition ?? [0.35, 1.04, 4.2];
  const lastChapterTarget: Vec3 = lastChapter?.cameraTarget ?? [0.0, 0.72, 2.05];

  const keyframes: KeyframePose[] = [
    // 0.00: Dramatic low front-3/4 hero reveal inside flooded tunnel
    { p: 0.0, camPos: [4.1, 1.38, -5.6], camTarget: [0, 0.68, -0.35], fov: 38, vehicleZ: 0 },
    // 0.14: Chapter 1 Headlights close-up
    { p: DETAIL_PHASE_START, camPos: firstChapterPos, camTarget: firstChapterTarget, fov: 35, vehicleZ: 0 },
    // 0.62: Chapter 3 Taillight close-up (dead behind car, aligned for forward launch!)
    { p: DETAIL_PHASE_END, camPos: lastChapterPos, camTarget: lastChapterTarget, fov: 36, vehicleZ: 0 },
    // 0.72: Tunnel departure chase cam accelerating toward exit portal (-Z)
    { p: 0.72, camPos: [0.35, 1.85, -11.0], camTarget: [0, 0.9, -24], fov: 44, vehicleZ: -19 },
    // 0.80: Exterior transition emerging onto coastal causeway
    { p: 0.8, camPos: [6.4, 5.2, -44], camTarget: [0, 0.8, -56], fov: 46, vehicleZ: -54 },
    // 0.86: Iconic top-down sea-road crane shot straight over ocean causeway
    { p: 0.86, camPos: [0.15, 21.5, -79.5], camTarget: [0, 0.5, -80], fov: 40, vehicleZ: -80 },
    // 0.94: Dealership approach swooping down toward glass pavilion
    { p: 0.94, camPos: [3.6, 3.0, -104], camTarget: [0, 1.8, -126], fov: 40, vehicleZ: -112 },
    // 1.00: Dealership-door stop with glass doors sliding open ahead
    { p: 1.0, camPos: [0.0, 1.88, -118.2], camTarget: [0, 1.85, -133], fov: 37, vehicleZ: -124.2 },
  ];

  let cameraPosition: Vec3;
  let cameraTarget: Vec3;
  let fov: number;
  let vehicleZ: number;

  if (p >= DETAIL_PHASE_START && p < DETAIL_PHASE_END) {
    const active = getActiveDetailChapter(vehicle, p);
    const current = chapters[Math.max(0, active.chapterIndex)] ?? chapters[0];
    const next = chapters[Math.min(chapters.length - 1, active.chapterIndex + 1)] ?? current;
    const blend = smoothstep(0.62, 1.0, active.localProgress);
    cameraPosition = lerpVec3(
      current?.cameraPosition ?? firstChapterPos,
      next?.cameraPosition ?? lastChapterPos,
      blend
    );
    cameraTarget = lerpVec3(
      current?.cameraTarget ?? firstChapterTarget,
      next?.cameraTarget ?? lastChapterTarget,
      blend
    );
    fov = 35;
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
  const skyColor = exteriorBlend > 0.5 ? '#071528' : '#04070e';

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
