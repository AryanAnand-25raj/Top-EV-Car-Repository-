import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { getSnapshotCatalogBundle } from '../lib/api.js';
import {
  getActiveDetailChapter,
  hasForbiddenIceClaim,
  resolveVehicleChapters,
} from '../experience/chapters/detail-chapters.js';
import { DetailChapterOverlay } from '../components/chapters/DetailChapterOverlay.js';

afterEach(() => {
  cleanup();
});

describe('Task 14 — Per-vehicle detail chapters, EV factual safety & Rarity->Mileage->Price hierarchy', () => {
  it('resolves non-empty EV-accurate chapters for all 51 vehicles with zero ICE claims', () => {
    const bundle = getSnapshotCatalogBundle();
    expect(bundle.vehicles).toHaveLength(51);

    for (const vehicle of bundle.vehicles) {
      const chapters = resolveVehicleChapters(vehicle);
      expect(chapters.length).toBeGreaterThanOrEqual(2);
      for (const ch of chapters) {
        expect(ch.caption.length).toBeGreaterThan(8);
        expect(hasForbiddenIceClaim(ch.part)).toBe(false);
        expect(hasForbiddenIceClaim(ch.caption)).toBe(false);
      }
    }
  });

  it('prevents cross-vehicle caption leakage across all 6 featured EVs', () => {
    const bundle = getSnapshotCatalogBundle();
    const seenCaptions = new Set<string>();

    for (const entry of bundle.featured) {
      const chapters = resolveVehicleChapters(entry.vehicle);
      for (const ch of chapters) {
        expect(seenCaptions.has(ch.caption)).toBe(false);
        seenCaptions.add(ch.caption);
      }
    }
  });

  it('renders one active chapter at a time, strict Rarity -> Mileage -> Price order, illustrative tags, and verbatim specs disclaimer', () => {
    const bundle = getSnapshotCatalogBundle();
    const taycan = bundle.vehicles.find((v) => v.slug === 'porsche-taycan');
    expect(taycan).toBeDefined();

    const active = getActiveDetailChapter(taycan!, 0.2);
    expect(active.inDetailPhase).toBe(true);
    expect(active.chapterIndex).toBe(0);

    render(
      <DetailChapterOverlay
        vehicle={taycan!}
        progress={0.2}
        onJumpToProgress={vi.fn()}
      />
    );

    expect(screen.getByTestId('active-chapter-caption').textContent).toBe(
      active.chapter?.caption
    );

    const list = screen.getByTestId('rarity-mileage-price-list');
    const items = Array.from(list.querySelectorAll('[data-stat-key]')).map((el) =>
      el.getAttribute('data-stat-key')
    );
    expect(items).toEqual(['rarity', 'mileage', 'price']);

    expect(screen.getAllByText('Illustrative').length).toBeGreaterThanOrEqual(3);
    expect(screen.getByTestId('chapter-specs-disclaimer').textContent).toBe(
      MANDATORY_DISCLAIMERS.specifications
    );
  });
});
