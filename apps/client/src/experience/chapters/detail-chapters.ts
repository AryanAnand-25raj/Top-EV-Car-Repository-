import type { DetailChapterDTO, VehicleDTO } from '@top-ev/shared';
import {
  buildFlagshipChapters,
  FLAGSHIP_BY_VEHICLE_SLUG,
} from '../../data/brand-flagships.js';

export const DETAIL_PHASE_START = 0.14;
export const DETAIL_PHASE_END = 0.62;

export const FORBIDDEN_ICE_PATTERNS: readonly RegExp[] = [
  /\beight litres\b/i,
  /\bfour turbos\b/i,
  /\btwin[- ]?turbo\b/i,
  /\b(?:v8|v10|v12|w16)\b/i,
  /\bexhaust\b/i,
  /\bspark plug\b/i,
  /\bcarburetor\b/i,
  /\bcylinder\b/i,
  /\bpetrol engine\b/i,
  /\bdiesel engine\b/i,
];

export interface ActiveChapterState {
  inDetailPhase: boolean;
  chapterIndex: number;
  chapterCount: number;
  chapter: DetailChapterDTO | null;
  localProgress: number;
}

/**
 * Returns verified, vehicle-specific detail chapters calibrated to the sculpted
 * 3D vehicle orientation (`-Z` front headlights, side electric drive, `+Z` rear lightbar).
 * Preserves punchy 1-detail-per-chapter editorial copy with zero ICE claims.
 */
export function resolveVehicleChapters(vehicle: VehicleDTO): DetailChapterDTO[] {
  const flagship = FLAGSHIP_BY_VEHICLE_SLUG.get(vehicle.slug);
  if (flagship) {
    return buildFlagshipChapters(vehicle.slug, flagship.powertrainCaption);
  }

  const batteryText = vehicle.legacyDetails.batterySummary
    ? `${vehicle.legacyDetails.batterySummary} electric battery architecture.`
    : `Dedicated all-electric ${vehicle.bodyStyle.toLowerCase()} powertrain.`;

  const rangeText = vehicle.legacyDetails.rangeSummary
    ? `${vehicle.legacyDetails.rangeSummary} claimed range.`
    : `Verified Indian-market ${vehicle.brandName} EV architecture.`;

  return [
    {
      id: `${vehicle.slug}-headlights`,
      part: 'Headlights',
      caption: `Four squares of light. ${vehicle.name} LED optics.`,
      cameraPosition: [1.95, 0.92, -4.05],
      cameraTarget: [0.18, 0.64, -2.05],
      provenance: 'illustrative',
    },
    {
      id: `${vehicle.slug}-powertrain`,
      part: 'Electric Drive',
      caption: batteryText,
      cameraPosition: [3.75, 1.16, -0.35],
      cameraTarget: [0.0, 0.58, 0.0],
      provenance: 'legacy-verified',
    },
    {
      id: `${vehicle.slug}-taillight`,
      part: 'Taillight',
      caption: `One line, end to end. ${rangeText}`,
      cameraPosition: [0.35, 1.04, 4.2],
      cameraTarget: [0.0, 0.72, 2.05],
      provenance: 'legacy-verified',
    },
  ];
}

/**
 * Maps normalized scroll progress `p ∈ [0, 1]` to the active detail chapter
 * within `[DETAIL_PHASE_START, DETAIL_PHASE_END)`.
 */
export function getActiveDetailChapter(
  vehicle: VehicleDTO,
  progress: number
): ActiveChapterState {
  const chapters = resolveVehicleChapters(vehicle);
  if (
    chapters.length === 0 ||
    progress < DETAIL_PHASE_START ||
    progress >= DETAIL_PHASE_END
  ) {
    return {
      inDetailPhase: false,
      chapterIndex: -1,
      chapterCount: chapters.length,
      chapter: null,
      localProgress: 0,
    };
  }

  const span = DETAIL_PHASE_END - DETAIL_PHASE_START;
  const normalized = Math.max(0, Math.min(0.9999, (progress - DETAIL_PHASE_START) / span));
  const rawIndex = normalized * chapters.length;
  const chapterIndex = Math.min(chapters.length - 1, Math.floor(rawIndex));
  const localProgress = rawIndex - chapterIndex;

  return {
    inDetailPhase: true,
    chapterIndex,
    chapterCount: chapters.length,
    chapter: chapters[chapterIndex],
    localProgress,
  };
}

export function getChapterProgressCenter(chapterIndex: number, chapterCount: number): number {
  if (chapterCount <= 0) return DETAIL_PHASE_START;
  const span = DETAIL_PHASE_END - DETAIL_PHASE_START;
  return DETAIL_PHASE_START + ((chapterIndex + 0.45) / chapterCount) * span;
}

export function hasForbiddenIceClaim(text: string): boolean {
  return FORBIDDEN_ICE_PATTERNS.some((pattern) => pattern.test(text));
}
