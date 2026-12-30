import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import {
  computeSpeedometer,
  SpeedometerHud,
} from '../components/speedometer/SpeedometerHud.js';
import { LetterRiseTitle } from '../components/speedometer/LetterRiseTitle.js';

afterEach(() => {
  cleanup();
});

describe('Task 13 — Speedometer HUD exact math & accessibility semantics', () => {
  it('computes exact needle rotation (-120 + p*240) and rounded speed (Math.round(p*420))', () => {
    expect(computeSpeedometer(0)).toEqual({ progress: 0, needleDeg: -120, speed: 0 });
    expect(computeSpeedometer(0.5)).toEqual({ progress: 0.5, needleDeg: 0, speed: 210 });
    expect(computeSpeedometer(1)).toEqual({ progress: 1, needleDeg: 120, speed: 420 });
  });

  it('renders exact DOM needle degrees, numeric km/h readout, and decorative non-vehicle-speed semantics at p=0, 0.5, 1', () => {
    const cases: Array<[number, string, string]> = [
      [0, '-120', '0'],
      [0.5, '0', '210'],
      [1, '120', '420'],
    ];

    for (const [p, expectedDeg, expectedSpeed] of cases) {
      cleanup();
      render(<SpeedometerHud progress={p} accentColor="#38BDF8" />);

      const needle = screen.getByTestId('speedometer-needle');
      expect(needle.getAttribute('data-needle-deg')).toBe(expectedDeg);
      expect(screen.getByTestId('speedometer-value').textContent).toBe(expectedSpeed);
      expect(screen.getByTestId('speedometer-unit').textContent).toBe('km/h');

      const gauge = screen.getByTestId('speedometer-hud');
      expect(gauge.getAttribute('aria-label')).toMatch(/not actual vehicle top speed/i);
      expect(screen.getByText(/Scroll pace · decorative/i)).toBeTruthy();
    }
  });

  it('renders LetterRiseTitle with clean accessible heading name', () => {
    render(<LetterRiseTitle text="Ioniq 5" reducedMotion />);
    const heading = screen.getByRole('heading', { name: 'Ioniq 5' });
    expect(heading).toBeTruthy();
  });
});
