import { describe, it, expect, vi, afterEach } from 'vitest';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  clampProgress,
  createScrollCoordinator,
  type LenisLike,
} from '../experience/animation/scroll-coordinator.js';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Task 11 — Lenis + GSAP ScrollTrigger single synchronized timing loop', () => {
  it('binds Lenis onto GSAP ticker without double-RAF and cleans up cleanly on destroy', () => {
    const el = document.createElement('div');
    document.body.appendChild(el);

    const onSpy = vi.fn();
    const rafSpy = vi.fn();
    const scrollToSpy = vi.fn();
    const destroySpy = vi.fn();

    const fakeLenis: LenisLike = {
      on: onSpy,
      raf: rafSpy,
      scrollTo: scrollToSpy,
      destroy: destroySpy,
      velocity: 0,
    };

    const addTickerSpy = vi.spyOn(gsap.ticker, 'add');
    const removeTickerSpy = vi.spyOn(gsap.ticker, 'remove');
    const lagSpy = vi.spyOn(gsap.ticker, 'lagSmoothing');

    const coordinator = createScrollCoordinator({
      triggerElement: el,
      reducedMotion: false,
      createLenis: () => fakeLenis,
    });

    expect(coordinator.usesLenis).toBe(true);
    expect(coordinator.hasInternalRaf).toBe(false);
    expect(onSpy).toHaveBeenCalledWith('scroll', ScrollTrigger.update);
    expect(lagSpy).toHaveBeenCalledWith(0);
    expect(addTickerSpy).toHaveBeenCalledTimes(1);

    // Invoke registered GSAP ticker callback and ensure Lenis receives time in ms
    const registeredCallback = addTickerSpy.mock.calls[0]?.[0] as ((t: number) => void) | undefined;
    expect(typeof registeredCallback).toBe('function');
    registeredCallback?.(1.25);
    expect(rafSpy).toHaveBeenCalledWith(1250);

    coordinator.destroy();
    expect(removeTickerSpy).toHaveBeenCalledWith(registeredCallback);
    expect(destroySpy).toHaveBeenCalledTimes(1);

    document.body.removeChild(el);
  });

  it('bypasses Lenis completely under prefers-reduced-motion and tracks native normalized progress', () => {
    const el = document.createElement('div');
    Object.defineProperty(el, 'offsetHeight', { value: 3000, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 1000, configurable: true });
    vi.spyOn(el, 'getBoundingClientRect').mockReturnValue({
      top: -1000,
      bottom: 2000,
      left: 0,
      right: 1200,
      width: 1200,
      height: 3000,
      x: 0,
      y: -1000,
      toJSON: () => ({}),
    });

    const createLenisSpy = vi.fn();
    const progressUpdates: number[] = [];

    const coordinator = createScrollCoordinator({
      triggerElement: el,
      reducedMotion: true,
      createLenis: createLenisSpy,
      onProgress: (snap) => progressUpdates.push(snap.progress),
    });

    expect(coordinator.usesLenis).toBe(false);
    expect(createLenisSpy).not.toHaveBeenCalled();
    expect(coordinator.state.isReducedMotion).toBe(true);
    expect(coordinator.state.progress).toBeCloseTo(0.5, 3);
    expect(progressUpdates[progressUpdates.length - 1]).toBeCloseTo(0.5, 3);

    coordinator.destroy();
  });

  it('clamps normalized scroll progress strictly inside [0, 1]', () => {
    expect(clampProgress(-0.4)).toBe(0);
    expect(clampProgress(0.42)).toBe(0.42);
    expect(clampProgress(1.8)).toBe(1);
    expect(clampProgress(Number.NaN)).toBe(0);
  });
});
