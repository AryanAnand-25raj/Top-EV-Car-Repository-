import { describe, it, expect } from 'vitest';
import { getSnapshotCatalogBundle } from '../lib/api.js';
import {
  evaluateExperienceTimeline,
  type ExperienceStage,
} from '../experience/animation/drive-timeline.js';

function vecDistance(a: [number, number, number], b: [number, number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

describe('Task 15 — Coastal Drive Sequence & Dealership Handoff Continuity', () => {
  it('traverses all cinematic stages in exact order without camera discontinuities', () => {
    const bundle = getSnapshotCatalogBundle();
    const ioniq5 = bundle.vehicles.find((v) => v.slug === 'hyundai-ioniq-5')!;

    const visitedStages: ExperienceStage[] = [];
    let prevPos: [number, number, number] | null = null;

    // Sample 200 continuous steps across p in [0, 1]
    for (let i = 0; i <= 200; i++) {
      const p = i / 200;
      const frame = evaluateExperienceTimeline(p, ioniq5);

      if (visitedStages[visitedStages.length - 1] !== frame.stage) {
        visitedStages.push(frame.stage);
      }

      if (prevPos) {
        const jump = vecDistance(prevPos, frame.cameraPosition);
        // Smooth continuous trajectory: no abrupt camera teleports between consecutive 0.5% steps
        expect(jump).toBeLessThan(6.5);
      }
      prevPos = frame.cameraPosition;
    }

    expect(visitedStages).toEqual([
      'hero-tunnel',
      'detail-chapters',
      'tunnel-departure',
      'exterior-transition',
      'sea-road-topdown',
      'dealership-approach',
      'dealership-door',
    ]);
  });

  it('reaches elevated top-down sea-road shot and hands off cleanly at the dealership door', () => {
    const bundle = getSnapshotCatalogBundle();
    const taycan = bundle.vehicles.find((v) => v.slug === 'porsche-taycan')!;

    const seaRoadFrame = evaluateExperienceTimeline(0.86, taycan);
    expect(seaRoadFrame.stage).toBe('sea-road-topdown');
    expect(seaRoadFrame.cameraPosition[1]).toBeGreaterThanOrEqual(15);
    expect(seaRoadFrame.seaRoadVisible).toBe(true);

    const doorFrame = evaluateExperienceTimeline(0.99, taycan);
    expect(doorFrame.stage).toBe('dealership-door');
    expect(doorFrame.showroomHandoffReady).toBe(true);
    expect(doorFrame.vehicleZ).toBeLessThan(-115);
  });
});
