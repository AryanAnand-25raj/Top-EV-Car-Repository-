import type { VehicleDTO } from '@top-ev/shared';
import {
  DETAIL_PHASE_END,
  DETAIL_PHASE_START,
  getActiveDetailChapter,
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
  { stage: 'detail-chapters', label: 'Details', progress: 0.3 },
  { stage: 'tunnel-departure', label: 'Departure', progress: 0.67 },
  { stage: 'sea-road-topdown', label: 'Sea Road', progress: 0.85 },
  { stage: 'dealership-door', label: 'Showroom Door', progress: 0.99 },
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
 * Evaluates a continuous, discontinuity-free camera and vehicle trajectory from
 * `p = 0` (flooded subterranean tunnel hero) through per-vehicle detail chapters,
 * tunnel departure, exterior ocean transition, top-down sea-road shot, dealership
 * approach, and the dealership-door showroom handoff at `p = 1`.
 */
export function evaluateExperienceTimeline(
  rawProgress: number,
  vehicle: VehicleDTO
): TimelineFrame {
  const p = Math.max(0, Math.min(1, Number.isFinite(rawProgress) ? rawProgress : 0));

  const chapterState = getActiveDetailChapter(vehicle, DETAIL_PHASE_START + 0.01);
  const firstChapterPos: Vec3 = chapterState.chapter?.cameraPosition ?? [3.2, 1.15, 3.2];
  const firstChapterTarget: Vec3 = chapterState.chapter?.cameraTarget ?? [0, 0.72, 0.4];

  const lastChapterState = getActiveDetailChapter(vehicle, DETAIL_PHASE_END - 0.01);
  const lastChapterPos: Vec3 = lastChapterState.chapter?.cameraPosition ?? [-3.0, 1.3, -2.9];
  const lastChapterTarget: Vec3 = lastChapterState.chapter?.cameraTarget ?? [0, 0.74, -0.4];

  const keyframes: KeyframePose[] = [
    // 0.00: Hero tunnel opening framing
    { p: 0.0, camPos: [3.9, 1.45, 5.9], camTarget: [0, 0.72, 0], fov: 38, vehicleZ: 0 },
    // 0.14: Detail chapters entry
    { p: DETAIL_PHASE_START, camPos: firstChapterPos, camTarget: firstChapterTarget, fov: 36, vehicleZ: 0 },
    // 0.62: Detail chapters exit
    { p: DETAIL_PHASE_END, camPos: lastChapterPos, camTarget: lastChapterTarget, fov: 36, vehicleZ: 0 },
    // 0.72: Tunnel departure chase cam accelerating toward exit portal (-Z)
    { p: 0.72, camPos: [0.4, 1.75, -10.5], camTarget: [0, 0.9, -22], fov: 44, vehicleZ: -18 },
    // 0.80: Exterior transition emerging onto coastal causeway
    { p: 0.8, camPos: [6.5, 4.8, -42], camTarget: [0, 0.8, -54], fov: 46, vehicleZ: -52 },
    // 0.86: Top-down sea-road crane shot looking straight down over causeway & ocean
    { p: 0.86, camPos: [0.2, 18.5, -78], camTarget: [0, 0.5, -80], fov: 42, vehicleZ: -80 },
    // 0.94: Dealership approach swooping down toward glass pavilion
    { p: 0.94, camPos: [3.8, 3.1, -104], camTarget: [0, 1.8, -124], fov: 40, vehicleZ: -112 },
    // 1.00: Dealership-door endpoint ready for seamless showroom handoff
    { p: 1.0, camPos: [0.0, 1.95, -118.5], camTarget: [0, 1.75, -132], fov: 38, vehicleZ: -124.5 },
  ];

  // Inside the detail chapters phase, smoothly interpolate between the vehicle's own chapters
  let cameraPosition: Vec3;
  let cameraTarget: Vec3;
  let fov: number;
  let vehicleZ: number;

  if (p >= DETAIL_PHASE_START && p < DETAIL_PHASE_END) {
    const active = getActiveDetailChapter(vehicle, p);
    const chapters =
      vehicle.detailChapters.length > 0
        ? vehicle.detailChapters
        : [
            {
              id: 'fallback',
              part: 'Profile',
              caption: vehicle.name,
              cameraPosition: firstChapterPos,
              cameraTarget: firstChapterTarget,
            },
          ];
    const current = chapters[Math.max(0, active.chapterIndex)] ?? chapters[0];
    const next = chapters[Math.min(chapters.length - 1, active.chapterIndex + 1)] ?? current;
    const blend = smoothstep(0.65, 1.0, active.localProgress);
    cameraPosition = lerpVec3(
      current.cameraPosition ?? firstChapterPos,
      next.cameraPosition ?? lastChapterPos,
      blend
    );
    cameraTarget = lerpVec3(
      current.cameraTarget ?? firstChapterTarget,
      next.cameraTarget ?? lastChapterTarget,
      blend
    );
    fov = 36;
    vehicleZ = 0;
  } else {
    // Find bounding keyframes and smoothly interpolate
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
  let stageLabel = 'Tunnel Showcase';
  if (p >= 0.96) {
    stage = 'dealership-door';
    stageLabel = 'Dealership Entrance';
  } else if (p >= 0.9) {
    stage = 'dealership-approach';
    stageLabel = 'Dealership Approach';
  } else if (p >= 0.8) {
    stage = 'sea-road-topdown';
    stageLabel = 'Coastal Sea Road';
  } else if (p >= 0.72) {
    stage = 'exterior-transition';
    stageLabel = 'Coastal Exit';
  } else if (p >= DETAIL_PHASE_END) {
    stage = 'tunnel-departure';
    stageLabel = 'Tunnel Departure';
  } else if (p >= DETAIL_PHASE_START) {
    stage = 'detail-chapters';
    stageLabel = 'Vehicle Details';
  }

  const exteriorBlend = smoothstep(0.68, 0.78, p);
  const skyColor = exteriorBlend > 0.5 ? '#071324' : '#04070e';

  return {
    progress: p,
    stage,
    stageLabel,
    cameraPosition,
    cameraTarget,
    fov,
    vehicleZ,
    tunnelVisible: p < 0.82,
    seaRoadVisible: p >= 0.58,
    showroomHandoffReady: p >= 0.95,
    skyColor,
    fogNear: lerpNum(14, 24, exteriorBlend),
    fogFar: lerpNum(58, 130, exteriorBlend),
  };
}
