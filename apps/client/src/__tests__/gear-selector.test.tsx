import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import gsap from 'gsap';
import { getSnapshotCatalogBundle } from '../lib/api.js';
import {
  GearSelector,
  computeHGateWaypoints,
  NEUTRAL_Y,
} from '../components/gear-selector/GearSelector.js';
import {
  SpeedStreaks,
  SPEED_STREAK_COUNT,
  SPEED_STREAK_STAGGER_SECONDS,
} from '../components/gear-selector/SpeedStreaks.js';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Task 12 — H-Pattern Gear Selector & 3-bar Speed Streaks', () => {
  it('renders SVG H-pattern with all 6 reachable gear slots, keyboard shortcuts, and 51-EV slot reassignment', () => {
    const bundle = getSnapshotCatalogBundle();
    const onSelectSlot = vi.fn();
    const onAssignVehicle = vi.fn();

    render(
      <GearSelector
        featured={bundle.featured}
        allVehicles={bundle.vehicles}
        activeSlot={1}
        onSelectSlot={onSelectSlot}
        onAssignVehicle={onAssignVehicle}
        accentColor="#38BDF8"
      />
    );

    expect(screen.getByTestId('h-pattern-svg')).toBeTruthy();
    expect(screen.getByTestId('gear-active-dot')).toBeTruthy();

    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(6);

    // Click gear 4
    fireEvent.click(radios[3]);
    expect(onSelectSlot).toHaveBeenCalledWith(4);

    // Digit key shortcut '6'
    fireEvent.keyDown(window, { key: '6' });
    expect(onSelectSlot).toHaveBeenCalledWith(6);

    // Arrow key navigation inside radiogroup: from slot 1 (col 0, row 0) ArrowRight -> slot 3 (col 1, row 0)
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowRight' });
    expect(onSelectSlot).toHaveBeenCalledWith(3);

    // Reassign any of the 51 vehicles into Gear 1
    fireEvent.click(screen.getByRole('button', { name: /Swap Slot 1/i }));
    const select = screen.getByLabelText(/Assign any of 51 EVs to Gear 1/i);
    fireEvent.change(select, { target: { value: 'tata-nexon-ev' } });
    expect(onAssignVehicle).toHaveBeenCalledWith(1, 'tata-nexon-ev');
  });

  it('routes H-gate dot animation through the central neutral channel between columns', () => {
    const waypoints = computeHGateWaypoints(1, 6);
    expect(waypoints).toHaveLength(3);
    expect(waypoints[0].y).toBe(NEUTRAL_Y);
    expect(waypoints[1].y).toBe(NEUTRAL_Y);
    expect(waypoints[2].x).toBe(112);
    expect(waypoints[2].y).toBe(88);
  });

  it('renders exactly 3 speed streaks in vehicle color animating scaleX(1)->scaleX(0) with exact 0.08s stagger', () => {
    const fromToSpy = vi.spyOn(gsap, 'fromTo');

    render(<SpeedStreaks triggerKey="porsche-taycan" color="#D5001C" reducedMotion={false} />);

    const bars = screen.getAllByTestId('speed-streak-bar');
    expect(SPEED_STREAK_COUNT).toBe(3);
    expect(SPEED_STREAK_STAGGER_SECONDS).toBe(0.08);
    expect(bars).toHaveLength(3);
    expect(bars[0].getAttribute('data-stagger-delay')).toBe('0.00');
    expect(bars[1].getAttribute('data-stagger-delay')).toBe('0.08');
    expect(bars[2].getAttribute('data-stagger-delay')).toBe('0.16');
    expect(screen.getByTestId('speed-streaks').getAttribute('data-streak-color')).toBe('#D5001C');

    expect(fromToSpy).toHaveBeenCalledTimes(1);
    const [, fromVars, toVars] = fromToSpy.mock.calls[0];
    expect(fromVars).toMatchObject({ scaleX: 1, transformOrigin: 'right center' });
    expect(toVars).toMatchObject({
      scaleX: 0,
      ease: 'power3.out',
      stagger: 0.08,
    });
  });
});
