import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { getSnapshotCatalogBundle } from '../lib/api.js';
import { PRIMARY_21_BRAND_FLAGSHIPS } from '../data/brand-flagships.js';
import {
  getActiveDetailChapter,
  hasForbiddenIceClaim,
  resolveVehicleChapters,
} from '../experience/chapters/detail-chapters.js';
import { DetailChapterOverlay } from '../components/chapters/DetailChapterOverlay.js';

afterEach(() => {
  cleanup();
});

describe('Task 14 & 21-Brand Flagship Chapters — EV factual safety & Rare->Mileage->Price hierarchy', () => {
  it('curates one top flagship EV for every single one of the 21 verified brands with unique EV powertrain copy', () => {
    const bundle = getSnapshotCatalogBundle();
    expect(PRIMARY_21_BRAND_FLAGSHIPS).toHaveLength(21);

    const coveredBrands = new Set(PRIMARY_21_BRAND_FLAGSHIPS.map((f) => f.brandSlug));
    expect(coveredBrands.size).toBe(21);
    for (const brand of bundle.brands) {
      expect(coveredBrands.has(brand.slug)).toBe(true);
    }

    const seenPowertrainCaptions = new Set<string>();
    for (const flagship of PRIMARY_21_BRAND_FLAGSHIPS) {
      const vehicle = bundle.vehicles.find((v) => v.slug === flagship.vehicleSlug);
      expect(vehicle).toBeDefined();
      expect(hasForbiddenIceClaim(flagship.powertrainCaption)).toBe(false);
      expect(seenPowertrainCaptions.has(flagship.powertrainCaption)).toBe(false);
      seenPowertrainCaptions.add(flagship.powertrainCaption);
    }
  });

  it('resolves non-empty EV-accurate chapters for all 51 vehicles with zero ICE claims', () => {
    const bundle = getSnapshotCatalogBundle();
    expect(bundle.vehicles).toHaveLength(51);

    for (const vehicle of bundle.vehicles) {
      const chapters = resolveVehicleChapters(vehicle);
      expect(chapters.length).toBeGreaterThanOrEqual(3);
      for (const ch of chapters) {
        expect(ch.caption.length).toBeGreaterThan(8);
        expect(hasForbiddenIceClaim(ch.part)).toBe(false);
        expect(hasForbiddenIceClaim(ch.caption)).toBe(false);
      }
    }
  });

  it('renders one active chapter at a time, strict Rare -> Mileage -> Price order, illustrative tags, and verbatim specs disclaimer', () => {
    const bundle = getSnapshotCatalogBundle();
    const taycan = bundle.vehicles.find((v) => v.slug === 'porsche-taycan');
    expect(taycan).toBeDefined();

    const active = getActiveDetailChapter(taycan!, 0.2);
    expect(active.inDetailPhase).toBe(true);
    expect(active.chapterIndex).toBe(0);
    expect(active.chapter?.caption).toBe('Four squares of light.');

    render(
      <DetailChapterOverlay
        vehicle={taycan!}
        progress={0.2}
        onJumpToProgress={vi.fn()}
      />
    );

    expect(screen.getByTestId('active-chapter-caption').textContent).toContain(
      'Four squares of light.'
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
