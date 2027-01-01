import { expect, it } from 'vitest';
import { PRIMARY_21_BRAND_FLAGSHIPS } from '../data/brand-flagships.js';
import { coachwork } from '../experience/models/coachwork.js';
import { buildCoachwork, buildWheel } from '../experience/models/body-builder.js';

it('gives each flagship its own body profile and lamp design', () => {
  const profiles = PRIMARY_21_BRAND_FLAGSHIPS.map((entry) => coachwork[entry.vehicleSlug]);
  expect(new Set(profiles.map((car) => car.face)).size).toBe(21);
  expect(new Set(profiles.map((car) => car.glass.join())).size).toBe(21);
});

it.each(PRIMARY_21_BRAND_FLAGSHIPS)('builds finite batched geometry for $vehicleSlug', ({ vehicleSlug }) => {
  const car = coachwork[vehicleSlug];
  const body = buildCoachwork(car);
  const wheel = buildWheel(car.radius, car.spokes);
  expect(body.map((b) => b.material)).toEqual(expect.arrayContaining(['paint', 'led', 'red', 'glass']));
  expect(body.length + 4 * wheel.length).toBeLessThan(30);
  for (const { geometry } of [...body, ...wheel]) {
    for (const name of ['position', 'normal', 'uv']) {
      expect(geometry.getAttribute(name).array.every(Number.isFinite)).toBe(true);
    }
    geometry.dispose();
  }
});
