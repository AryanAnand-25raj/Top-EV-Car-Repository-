import type {
  BrandDTO,
  DiscrepancyNoteDTO,
  ExperienceProfileDTO,
  GearSlot,
  ModelAssetDTO,
  VehicleDTO,
} from '@top-ev/shared';
import catalogSnapshot from '../data/catalog-snapshot.json';

export interface FeaturedExperienceEntry {
  gearSlot: GearSlot;
  profile: ExperienceProfileDTO;
  vehicle: VehicleDTO;
  brand: BrandDTO;
  modelAsset: ModelAssetDTO | null;
}

export interface CatalogBundle {
  brands: BrandDTO[];
  vehicles: VehicleDTO[];
  modelAssets: ModelAssetDTO[];
  experienceProfiles: ExperienceProfileDTO[];
  featured: FeaturedExperienceEntry[];
  discrepancies: DiscrepancyNoteDTO[];
  source: 'api' | 'snapshot';
}

interface RawSnapshot {
  brands: BrandDTO[];
  vehicles: VehicleDTO[];
  modelAssets: ModelAssetDTO[];
  experienceProfiles: ExperienceProfileDTO[];
  discrepancies: DiscrepancyNoteDTO[];
}

export function buildFeaturedFromBundle(
  brands: BrandDTO[],
  vehicles: VehicleDTO[],
  modelAssets: ModelAssetDTO[],
  profiles: ExperienceProfileDTO[]
): FeaturedExperienceEntry[] {
  const brandBySlug = new Map(brands.map((b) => [b.slug, b]));
  const vehicleBySlug = new Map(vehicles.map((v) => [v.slug, v]));
  const assetBySlug = new Map(modelAssets.map((a) => [a.vehicleSlug, a]));

  return profiles
    .filter((p) => p.featured && typeof p.gearSlot === 'number')
    .sort((a, b) => (a.gearSlot ?? 99) - (b.gearSlot ?? 99))
    .flatMap((profile) => {
      const vehicle = vehicleBySlug.get(profile.vehicleSlug);
      const brand = vehicle ? brandBySlug.get(vehicle.brandSlug) : undefined;
      if (!vehicle || !brand || typeof profile.gearSlot !== 'number') return [];
      return [
        {
          gearSlot: profile.gearSlot,
          profile,
          vehicle,
          brand,
          modelAsset: assetBySlug.get(profile.vehicleSlug) ?? null,
        },
      ];
    });
}

export function getSnapshotCatalogBundle(): CatalogBundle {
  const snap = catalogSnapshot as unknown as RawSnapshot;
  return {
    brands: snap.brands,
    vehicles: snap.vehicles,
    modelAssets: snap.modelAssets,
    experienceProfiles: snap.experienceProfiles,
    featured: buildFeaturedFromBundle(
      snap.brands,
      snap.vehicles,
      snap.modelAssets,
      snap.experienceProfiles
    ),
    discrepancies: snap.discrepancies,
    source: 'snapshot',
  };
}

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 2500): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} for ${url}`);
    }
    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Loads catalog data from the configured Express/MongoDB API when available,
 * and falls back transparently to the build-verified catalog snapshot when
 * running statically (e.g., GitHub Pages or offline preview).
 */
export async function loadCatalogBundle(): Promise<CatalogBundle> {
  const apiBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  const snapshot = getSnapshotCatalogBundle();

  if (!apiBase) {
    return snapshot;
  }

  try {
    const [brandsRes, vehiclesRes, featuredRes] = await Promise.all([
      fetchJsonWithTimeout<{
        data: BrandDTO[];
        meta?: { discrepancies?: DiscrepancyNoteDTO[] };
      }>(`${apiBase}/api/brands`),
      fetchJsonWithTimeout<{ data: VehicleDTO[] }>(`${apiBase}/api/vehicles`),
      fetchJsonWithTimeout<{ data: FeaturedExperienceEntry[] }>(
        `${apiBase}/api/experience/featured`
      ),
    ]);

    return {
      brands: brandsRes.data,
      vehicles: vehiclesRes.data,
      modelAssets: snapshot.modelAssets,
      experienceProfiles: featuredRes.data.map((f) => f.profile),
      featured: featuredRes.data,
      discrepancies: brandsRes.meta?.discrepancies ?? snapshot.discrepancies,
      source: 'api',
    };
  } catch {
    return snapshot;
  }
}
