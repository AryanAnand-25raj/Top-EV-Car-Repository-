import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type {
  BrandDTO,
  DiscrepancyNoteDTO,
  GearSlot,
  ModelAssetDTO,
  VehicleDTO,
} from '@top-ev/shared';
import {
  getSnapshotCatalogBundle,
  loadCatalogBundle,
  type CatalogBundle,
  type FeaturedExperienceEntry,
} from '../lib/api.js';
import { ambientAudio } from '../lib/audio.js';

export interface CatalogContextValue {
  brands: BrandDTO[];
  vehicles: VehicleDTO[];
  modelAssets: ModelAssetDTO[];
  featured: FeaturedExperienceEntry[];
  discrepancies: DiscrepancyNoteDTO[];
  dataSource: 'api' | 'snapshot';
  loading: boolean;
  error: string | null;
  hasStarted: boolean;
  startExperience: (withAudio?: boolean) => void;
  audioEnabled: boolean;
  toggleAudio: () => void;
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
  activeGearSlot: GearSlot;
  setActiveGearSlot: (slot: GearSlot) => void;
  activeEntry: FeaturedExperienceEntry | null;
  assignVehicleToGearSlot: (slot: GearSlot, vehicleSlug: string) => void;
  retryLoad: () => void;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

function detectInitialReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const initialBundle = useMemo(() => getSnapshotCatalogBundle(), []);
  const hasRemoteApi = Boolean((import.meta.env.VITE_API_BASE_URL || '').trim());
  const [bundle, setBundle] = useState<CatalogBundle>(initialBundle);
  const [featured, setFeatured] = useState<FeaturedExperienceEntry[]>(initialBundle.featured);
  const [loading, setLoading] = useState<boolean>(hasRemoteApi);
  const [error, setError] = useState<string | null>(null);
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(detectInitialReducedMotion);
  const [activeGearSlot, setActiveGearSlot] = useState<GearSlot>(1);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const loaded = await loadCatalogBundle();
      setBundle(loaded);
      setFeatured(loaded.featured);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load EV catalog.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    return () => {
      ambientAudio.dispose();
    };
  }, []);

  const activeEntry = useMemo(() => {
    return featured.find((entry) => entry.gearSlot === activeGearSlot) ?? featured[0] ?? null;
  }, [featured, activeGearSlot]);

  useEffect(() => {
    if (!activeEntry || typeof document === 'undefined') return;
    document.documentElement.style.setProperty(
      '--accent-color',
      activeEntry.profile.transitionColor || activeEntry.brand.theme.accent || '#38bdf8'
    );
  }, [activeEntry]);

  const startExperience = useCallback((withAudio = false) => {
    setHasStarted(true);
    if (withAudio) {
      const enabled = ambientAudio.enable();
      setAudioEnabled(enabled);
    }
  }, []);

  const toggleAudio = useCallback(() => {
    setAudioEnabled((prev) => {
      if (prev) {
        ambientAudio.disable();
        return false;
      }
      return ambientAudio.enable();
    });
  }, []);

  const toggleReducedMotion = useCallback(() => {
    setReducedMotion((prev) => !prev);
  }, []);

  const assignVehicleToGearSlot = useCallback(
    (slot: GearSlot, vehicleSlug: string) => {
      const vehicle = bundle.vehicles.find((v) => v.slug === vehicleSlug);
      if (!vehicle) return;
      const brand = bundle.brands.find((b) => b.slug === vehicle.brandSlug);
      if (!brand) return;
      const modelAsset = bundle.modelAssets.find((a) => a.vehicleSlug === vehicleSlug) ?? null;

      setFeatured((prev) => {
        const existingSlot = prev.find((e) => e.gearSlot === slot);
        const replacement: FeaturedExperienceEntry = {
          gearSlot: slot,
          vehicle,
          brand,
          modelAsset,
          profile: {
            vehicleSlug: vehicle.slug,
            gearSlot: slot,
            transitionColor: brand.theme.accent || existingSlot?.profile.transitionColor || '#38bdf8',
            cameraKeyframes: existingSlot?.profile.cameraKeyframes ?? [],
            showroomPosition: existingSlot?.profile.showroomPosition,
            featured: true,
            provenance: 'illustrative',
            status: 'verified',
          },
        };
        return prev
          .filter((e) => e.gearSlot !== slot)
          .concat(replacement)
          .sort((a, b) => a.gearSlot - b.gearSlot);
      });
      setActiveGearSlot(slot);
    },
    [bundle.brands, bundle.modelAssets, bundle.vehicles]
  );

  const value = useMemo<CatalogContextValue>(
    () => ({
      brands: bundle.brands,
      vehicles: bundle.vehicles,
      modelAssets: bundle.modelAssets,
      featured,
      discrepancies: bundle.discrepancies,
      dataSource: bundle.source,
      loading,
      error,
      hasStarted,
      startExperience,
      audioEnabled,
      toggleAudio,
      reducedMotion,
      toggleReducedMotion,
      activeGearSlot,
      setActiveGearSlot,
      activeEntry,
      assignVehicleToGearSlot,
      retryLoad: fetchData,
    }),
    [
      bundle,
      featured,
      loading,
      error,
      hasStarted,
      startExperience,
      audioEnabled,
      toggleAudio,
      reducedMotion,
      toggleReducedMotion,
      activeGearSlot,
      activeEntry,
      assignVehicleToGearSlot,
      fetchData,
    ]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used inside a CatalogProvider.');
  }
  return ctx;
}
