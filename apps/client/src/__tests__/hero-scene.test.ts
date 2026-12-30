import { describe, it, expect } from 'vitest';
import { getHeroQualityConfig } from '../experience/scenes/HeroTunnelScene.js';

describe('Task 10 — Cinematic Hero quality tiers & reflection budgets', () => {
  it('enables single-pass planar reflector and selective bloom on desktop high tier', () => {
    const high = getHeroQualityConfig('high');
    expect(high.usePlanarReflector).toBe(true);
    expect(high.reflectorResolution).toBeLessThanOrEqual(512);
    expect(high.enableBloom).toBe(true);
    expect(high.ribCount).toBeGreaterThanOrEqual(12);
    expect(high.dpr[1]).toBeLessThanOrEqual(1.75);
  });

  it('disables expensive planar reflector and postprocessing bloom on mobile tier', () => {
    const mobile = getHeroQualityConfig('mobile');
    expect(mobile.usePlanarReflector).toBe(false);
    expect(mobile.reflectorResolution).toBe(0);
    expect(mobile.enableBloom).toBe(false);
    expect(mobile.ribCount).toBeLessThan(getHeroQualityConfig('high').ribCount);
    expect(mobile.dpr[1]).toBeLessThanOrEqual(1.25);
  });
});
