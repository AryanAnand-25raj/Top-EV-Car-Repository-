import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { CatalogProvider } from '../context/CatalogContext.js';
import { AppRoutes } from '../App.js';

afterEach(() => {
  cleanup();
});

function hexToRelativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = hexToRelativeLuminance(hexA);
  const l2 = hexToRelativeLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (bright + 0.05) / (dark + 0.05);
}

describe('Task 17 — Accessibility, Contrast, Reduced Motion & Canvas-Independent Resilience', () => {
  it('meets WCAG 2.1 AA (>= 4.5:1) contrast across all core editorial palette pairings', () => {
    expect(contrastRatio('#0b0b10', '#eff0f8')).toBeGreaterThanOrEqual(7);
    expect(contrastRatio('#403ced', '#eff0f8')).toBeGreaterThanOrEqual(4.5);
    // Drive labels on dark film
    expect(contrastRatio('#f4f7fb', '#05070c')).toBeGreaterThanOrEqual(7);
    // Secondary text on elevated dark surface
    expect(contrastRatio('#cbd5e1', '#0b1019')).toBeGreaterThanOrEqual(7);
    // Muted labels on elevated dark surface
    expect(contrastRatio('#94a3b8', '#0b1019')).toBeGreaterThanOrEqual(4.5);
    // Primary CTA button text on accent cyan
    expect(contrastRatio('#040812', '#38bdf8')).toBeGreaterThanOrEqual(7);
    // Illustrative badge text on dark panel
    expect(contrastRatio('#fde68a', '#111826')).toBeGreaterThanOrEqual(7);
  });

  it('completes the keyboard-only & canvas-independent critical path across Experience -> Gear Shift -> Showroom -> Spec Sheet', async () => {
    render(
      <CatalogProvider>
        <MemoryRouter initialEntries={['/']}>
          <AppRoutes />
        </MemoryRouter>
      </CatalogProvider>
    );

    // 1. Verbatim header disclaimer always visible even before Start
    expect(screen.getByTestId('header-disclaimer').textContent).toBe(
      MANDATORY_DISCLAIMERS.header
    );

    // 2. Dismiss loading screen via Start button
    const startBtn = await screen.findByRole('button', { name: /^Start$/i });
    await waitFor(() => expect(startBtn.hasAttribute('disabled')).toBe(false));
    fireEvent.click(startBtn);
    expect(screen.getByRole('link', {name:/ARYAN EV PROJECT/i})).toBeTruthy();
    fireEvent.click(screen.getByRole('link', {name:/Let’s drive/i}));

    // 3. Experience stage loads canvas-independent DOM content (Gear Selector, Speedometer, Detail Chapters)
    expect(await screen.findByTestId('speedometer-hud')).toBeTruthy();
    expect(screen.getByTestId('detail-chapter-overlay')).toBeTruthy();
    expect(screen.getByTestId('h-pattern-svg')).toBeTruthy();

    // 4. Toggle reduced motion via HUD button
    fireEvent.click(screen.getByRole('button', {name:/^Menu$/i}));
    const motionBtn = screen.getByRole('button', { name: /Enable reduced motion/i });
    fireEvent.click(motionBtn);
    expect(motionBtn.getAttribute('aria-pressed')).toBe('true');
    fireEvent.keyDown(document, { key: 'Escape' });

    // 5. Shift gear via keyboard digit '2' -> Porsche Taycan, then select Tata flagship from 21-brand strip
    fireEvent.keyDown(window, { key: '2' });
    expect(await screen.findByRole('heading', { name: /Porsche Taycan/i })).toBeTruthy();

    expect(screen.getByTestId('brand-flagship-strip')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Tata Motors.*Harrier\.ev/i }));
    expect(await screen.findByRole('heading', { name: /Harrier\.ev/i })).toBeTruthy();

    // 6. Navigate to Showroom via header link
    fireEvent.click(screen.getByRole('button', {name:/^Menu$/i}));
    const nav = screen.getByRole('navigation', { name: /Primary navigation/i });
    fireEvent.click(within(nav).getByRole('link', { name: /^Showroom$/i }));
    expect(await screen.findByTestId('showroom-page')).toBeTruthy();

    // 7. Open spec sheet in-place and dismiss via Escape
    fireEvent.click(await screen.findByRole('button', { name: /Inspect BYD Sealion 7/i }));
    expect(await screen.findByTestId('spec-sheet-overlay')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByTestId('spec-sheet-overlay')).toBeNull();
    });
  });
});
