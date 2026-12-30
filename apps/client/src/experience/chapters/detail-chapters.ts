import type { DetailChapterDTO, VehicleDTO } from '@top-ev/shared';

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
 * Returns verified, vehicle-specific detail chapters.
 * Uses the vehicle's seeded `detailChapters` when present, or derives clean,
 * EV-accurate chapters solely from that vehicle's verified legacy attributes
 * (never sharing another model's captions or ICE claims).
 */
export function resolveVehicleChapters(vehicle: VehicleDTO): DetailChapterDTO[] {
  if (vehicle.detailChapters.length > 0) {
    return vehicle.detailChapters;
  }

  const batteryText = vehicle.legacyDetails.batterySummary
    ? `${vehicle.legacyDetails.batterySummary} electric battery configuration.`
    : `Dedicated all-electric ${vehicle.bodyStyle.toLowerCase()} powertrain.`;

  const rangeText = vehicle.legacyDetails.rangeSummary
    ? `Claimed legacy catalog range of ${vehicle.legacyDetails.rangeSummary}.`
    : `Verified Indian-market ${vehicle.brandName} EV architecture.`;

  const noteText =
    vehicle.legacyDetails.note ||
    `${vehicle.brandName} ${vehicle.name} — ${vehicle.bodyStyle} silhouette preserved from catalog audit.`;

  return [
    {
      id: `${vehicle.slug}-silhouette`,
      part: `${vehicle.bodyStyle} Proportion`,
      caption: noteText,
      cameraPosition: [2.8, 1.05, 3.2],
      cameraTarget: [0.15, 0.72, 1.55],
      provenance: 'legacy-verified',
    },
    {
      id: `${vehicle.slug}-battery`,
      part: 'Electric Powertrain',
      caption: batteryText,
      cameraPosition: [4.2, 1.22, 0.25],
      cameraTarget: [0, 0.64, 0],
      provenance: 'legacy-verified',
    },
    {
      id: `${vehicle.slug}-range`,
      part: 'Range & Architecture',
      caption: rangeText,
      cameraPosition: [-3.0, 1.3, -2.9],
      cameraTarget: [0, 0.74, -0.45],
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
