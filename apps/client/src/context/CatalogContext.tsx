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
import {
  BRAND_FLAGSHIP_ROSTER,
  PRIMARY_21_BRAND_FLAGSHIPS,
  type FlagshipBankId,
} from '../data/brand-flagships.js';

export interface CatalogContextValue {
  brands: BrandDTO[];
  vehicles: VehicleDTO[];
  modelAssets: ModelAssetDTO[];
  /** Active 6-gear bank entries currently loaded in the H-pattern shifter */
  featured: FeaturedExperienceEntry[];
  /** All 21 brands' #1 flagship EVs (one top car per verified brand) */
  allBrandFlagships: FeaturedExperienceEntry[];
  activeBank: FlagshipBankId;
  setActiveBank: (bank: FlagshipBankId) => void;
  selectFlagshipByVehicleSlug: (vehicleSlug: string) => void;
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

function buildBankedEntries(
  bundle: CatalogBundle
): Record<FlagshipBankId, FeaturedExperienceEntry[]> {
  const brandBySlug = new Map(bundle.brands.map((b) => [b.slug, b]));
  const vehicleBySlug = new Map(bundle.vehicles.map((v) => [v.slug, v]));
  const assetBySlug = new Map(bundle.modelAssets.map((a) => [a.vehicleSlug, a]));

  const banks: Record<FlagshipBankId, FeaturedExperienceEntry[]> = {
    0: [],
    1: [],
    2: [],
    3: [],
  };

  for (const cfg of BRAND_FLAGSHIP_ROSTER) {
    const vehicle = vehicleBySlug.get(cfg.vehicleSlug);
    const brand = vehicle ? brandBySlug.get(vehicle.brandSlug) : undefined;
    if (!vehicle || !brand) continue;

    const enrichedVehicle: VehicleDTO = {
      ...vehicle,
      display: {
        ...vehicle.display,
        rarity: cfg.rarityLabel,
        mileageExample: cfg.mileageExample,
        priceExample: vehicle.legacyDetails.startingPrice || vehicle.display.priceExample,
        isIllustrative: true,
      },
    };

    banks[cfg.bank].push({
      gearSlot: cfg.gearSlot,
      vehicle: enrichedVehicle,
      brand: {
        ...brand,
        theme: {
          primary: cfg.bodyPaint,
          accent: cfg.transitionColor,
        },
      },
      modelAsset: assetBySlug.get(cfg.vehicleSlug) ?? null,
      profile: {
        vehicleSlug: vehicle.slug,
        gearSlot: cfg.gearSlot,
        transitionColor: cfg.transitionColor,
        cameraKeyframes: [],
        featured: true,
        provenance: 'illustrative',
        status: 'verified',
      },
    });
  }

  for (const bankId of [0, 1, 2, 3] as FlagshipBankId[]) {
    banks[bankId].sort((a, b) => a.gearSlot - b.gearSlot);
  }

  return banks;
}

export function CatalogProvider({ children }: { children: React.ReactNode }) {
  const initialBundle = useMemo(() => getSnapshotCatalogBundle(), []);
  const hasRemoteApi = Boolean((import.meta.env.VITE_API_BASE_URL || '').trim());
  const [bundle, setBundle] = useState<CatalogBundle>(initialBundle);
  const [bankedFeatured, setBankedFeatured] = useState<
    Record<FlagshipBankId, FeaturedExperienceEntry[]>
  >(() => buildBankedEntries(initialBundle));
  const [activeBank, setActiveBank] = useState<FlagshipBankId>(0);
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
      setBankedFeatured(buildBankedEntries(loaded));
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

  const featured = useMemo(() => bankedFeatured[activeBank] ?? [], [bankedFeatured, activeBank]);

  const allBrandFlagships = useMemo(() => {
    // Gear overrides belong to the drive, never to the showroom roster.
    const flat = Object.values(buildBankedEntries(bundle)).flat();
    const bySlug = new Map(flat.map((e) => [e.vehicle.slug, e]));
    return PRIMARY_21_BRAND_FLAGSHIPS.flatMap((cfg) => {
      const found = bySlug.get(cfg.vehicleSlug);
      return found ? [found] : [];
    });
  }, [bundle]);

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

  const selectFlagshipByVehicleSlug = useCallback((vehicleSlug: string) => {
    const cfg = BRAND_FLAGSHIP_ROSTER.find((item) => item.vehicleSlug === vehicleSlug);
    const original = allBrandFlagships.find((entry) => entry.vehicle.slug === vehicleSlug);
    if (!cfg || !original) return;
    setBankedFeatured((banks) => {
      const entries = banks[cfg.bank];
      if (entries.some((entry) => entry.gearSlot === cfg.gearSlot && entry.vehicle.slug === vehicleSlug)) {
        return banks;
      }
      return {
        ...banks,
        [cfg.bank]: entries.map((entry) => (entry.gearSlot === cfg.gearSlot ? original : entry)),
      };
    });
    setActiveBank(cfg.bank);
    setActiveGearSlot(cfg.gearSlot);
  }, [allBrandFlagships]);

  const assignVehicleToGearSlot = useCallback(
    (slot: GearSlot, vehicleSlug: string) => {
      const vehicle = bundle.vehicles.find((v) => v.slug === vehicleSlug);
      if (!vehicle) return;
      const brand = bundle.brands.find((b) => b.slug === vehicle.brandSlug);
      if (!brand) return;
      const modelAsset = bundle.modelAssets.find((a) => a.vehicleSlug === vehicleSlug) ?? null;

      setBankedFeatured((prev) => {
        const currentBankList = prev[activeBank] ?? [];
        const existingSlot = currentBankList.find((e) => e.gearSlot === slot);
        const replacement: FeaturedExperienceEntry = {
          gearSlot: slot,
          vehicle,
          brand,
          modelAsset,
          profile: {
            vehicleSlug: vehicle.slug,
            gearSlot: slot,
            transitionColor:
              brand.theme.accent || existingSlot?.profile.transitionColor || '#38bdf8',
            cameraKeyframes: existingSlot?.profile.cameraKeyframes ?? [],
            showroomPosition: existingSlot?.profile.showroomPosition,
            featured: true,
            provenance: 'illustrative',
            status: 'verified',
          },
        };
        const updatedBank = currentBankList
          .filter((e) => e.gearSlot !== slot)
          .concat(replacement)
          .sort((a, b) => a.gearSlot - b.gearSlot);
        return {
          ...prev,
          [activeBank]: updatedBank,
        };
      });
      setActiveGearSlot(slot);
    },
    [activeBank, bundle.brands, bundle.modelAssets, bundle.vehicles]
  );

  const value = useMemo<CatalogContextValue>(
    () => ({
      brands: bundle.brands,
      vehicles: bundle.vehicles,
      modelAssets: bundle.modelAssets,
      featured,
      allBrandFlagships,
      activeBank,
      setActiveBank,
      selectFlagshipByVehicleSlug,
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
      allBrandFlagships,
      activeBank,
      selectFlagshipByVehicleSlug,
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
