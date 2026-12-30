import type {
  BrandDTO,
  DiscrepancyNoteDTO,
  ExperienceProfileDTO,
  ModelAssetDTO,
  VehicleDTO,
} from '@top-ev/shared';
import {
  BrandModel,
  DiscrepancyModel,
  ExperienceProfileModel,
  ModelAssetModel,
  VehicleModel,
} from '../models/index.js';
import type { SeedDataset } from '../seed/build-seed-data.js';

export interface VehicleFilter {
  brand?: string;
  featured?: boolean;
  search?: string;
}

export interface FeaturedExperienceEntry {
  gearSlot: number;
  profile: ExperienceProfileDTO;
  vehicle: VehicleDTO;
  brand: BrandDTO;
  modelAsset: ModelAssetDTO | null;
}

export interface CatalogRepository {
  listBrands(): Promise<BrandDTO[]>;
  getBrandBySlug(slug: string): Promise<BrandDTO | null>;
  listVehicles(filter?: VehicleFilter): Promise<VehicleDTO[]>;
  getVehicleBySlug(slug: string): Promise<VehicleDTO | null>;
  getFeaturedExperience(): Promise<FeaturedExperienceEntry[]>;
  getModelAssetByVehicleSlug(vehicleSlug: string): Promise<ModelAssetDTO | null>;
  getExperienceProfileByVehicleSlug(vehicleSlug: string): Promise<ExperienceProfileDTO | null>;
  listDiscrepancies(brandSlug?: string): Promise<DiscrepancyNoteDTO[]>;
}

/**
 * Resolves either canonical brand slug (e.g. "tata-motors") or friendly alias
 * (e.g. "tata", "tata-ev", "byd") against the verified brand list.
 */
function resolveBrandSlug(input: string, brands: BrandDTO[]): string | null {
  const norm = input.toLowerCase().trim();
  const exact = brands.find(
    (b) => b.slug === norm || b.brandKey.toLowerCase() === norm
  );
  if (exact) return exact.slug;

  const shortMatch = brands.find(
    (b) => b.slug.replace(/-india$|-motors$|-motor$|-cars$|-mobility$/, '') === norm
  );
  return shortMatch ? shortMatch.slug : null;
}

export class InMemoryCatalogRepository implements CatalogRepository {
  private readonly dataset: SeedDataset;

  constructor(dataset: SeedDataset) {
    this.dataset = dataset;
  }

  async listBrands(): Promise<BrandDTO[]> {
    return this.dataset.brands;
  }

  async getBrandBySlug(slug: string): Promise<BrandDTO | null> {
    const resolved = resolveBrandSlug(slug, this.dataset.brands);
    if (!resolved) return null;
    return this.dataset.brands.find((b) => b.slug === resolved) ?? null;
  }

  async listVehicles(filter: VehicleFilter = {}): Promise<VehicleDTO[]> {
    let items = [...this.dataset.vehicles];

    if (filter.brand) {
      const resolved = resolveBrandSlug(filter.brand, this.dataset.brands);
      if (!resolved) return [];
      items = items.filter((v) => v.brandSlug === resolved);
    }

    if (typeof filter.featured === 'boolean') {
      const featuredSet = new Set(
        this.dataset.experienceProfiles
          .filter((p) => p.featured)
          .map((p) => p.vehicleSlug)
      );
      items = items.filter((v) => featuredSet.has(v.slug) === filter.featured);
    }

    if (filter.search) {
      const q = filter.search.toLowerCase();
      items = items.filter(
        (v) =>
          v.name.toLowerCase().includes(q) ||
          v.brandName.toLowerCase().includes(q) ||
          v.bodyStyle.toLowerCase().includes(q) ||
          v.aliases.some((a) => a.toLowerCase().includes(q))
      );
    }

    return items;
  }

  async getVehicleBySlug(slug: string): Promise<VehicleDTO | null> {
    return this.dataset.vehicles.find((v) => v.slug === slug) ?? null;
  }

  async getFeaturedExperience(): Promise<FeaturedExperienceEntry[]> {
    const brandBySlug = new Map(this.dataset.brands.map((b) => [b.slug, b]));
    const vehicleBySlug = new Map(this.dataset.vehicles.map((v) => [v.slug, v]));
    const assetBySlug = new Map(this.dataset.modelAssets.map((a) => [a.vehicleSlug, a]));

    return this.dataset.experienceProfiles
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

  async getModelAssetByVehicleSlug(vehicleSlug: string): Promise<ModelAssetDTO | null> {
    return this.dataset.modelAssets.find((a) => a.vehicleSlug === vehicleSlug) ?? null;
  }

  async getExperienceProfileByVehicleSlug(
    vehicleSlug: string
  ): Promise<ExperienceProfileDTO | null> {
    return this.dataset.experienceProfiles.find((p) => p.vehicleSlug === vehicleSlug) ?? null;
  }

  async listDiscrepancies(brandSlug?: string): Promise<DiscrepancyNoteDTO[]> {
    if (!brandSlug) return this.dataset.discrepancies;
    return this.dataset.discrepancies.filter((d) => d.brandSlug === brandSlug);
  }
}

export class MongoCatalogRepository implements CatalogRepository {
  async listBrands(): Promise<BrandDTO[]> {
    const docs = await BrandModel.find().lean<BrandDTO[]>();
    return docs;
  }

  async getBrandBySlug(slug: string): Promise<BrandDTO | null> {
    const brands = await this.listBrands();
    const resolved = resolveBrandSlug(slug, brands);
    if (!resolved) return null;
    return brands.find((b) => b.slug === resolved) ?? null;
  }

  async listVehicles(filter: VehicleFilter = {}): Promise<VehicleDTO[]> {
    const query: Record<string, unknown> = {};

    if (filter.brand) {
      const brands = await this.listBrands();
      const resolved = resolveBrandSlug(filter.brand, brands);
      if (!resolved) return [];
      query.brandSlug = resolved;
    }

    if (typeof filter.featured === 'boolean') {
      const profiles = await ExperienceProfileModel.find({ featured: true })
        .select('vehicleSlug')
        .lean<Array<{ vehicleSlug: string }>>();
      const slugs = profiles.map((p) => p.vehicleSlug);
      query.slug = filter.featured ? { $in: slugs } : { $nin: slugs };
    }

    let docs = await VehicleModel.find(query).lean<VehicleDTO[]>();

    if (filter.search) {
      const q = filter.search.toLowerCase();
      docs = docs.filter(
        (v) =>
          v.name.toLowerCase().includes(q) ||
          v.brandName.toLowerCase().includes(q) ||
          v.bodyStyle.toLowerCase().includes(q) ||
          (v.aliases || []).some((a) => a.toLowerCase().includes(q))
      );
    }

    return docs;
  }

  async getVehicleBySlug(slug: string): Promise<VehicleDTO | null> {
    const doc = await VehicleModel.findOne({ slug }).lean<VehicleDTO | null>();
    return doc ?? null;
  }

  async getFeaturedExperience(): Promise<FeaturedExperienceEntry[]> {
    const [profiles, vehicles, brands, assets] = await Promise.all([
      ExperienceProfileModel.find({ featured: true }).sort({ gearSlot: 1 }).lean<ExperienceProfileDTO[]>(),
      VehicleModel.find().lean<VehicleDTO[]>(),
      BrandModel.find().lean<BrandDTO[]>(),
      ModelAssetModel.find().lean<ModelAssetDTO[]>(),
    ]);

    const vehicleBySlug = new Map(vehicles.map((v) => [v.slug, v]));
    const brandBySlug = new Map(brands.map((b) => [b.slug, b]));
    const assetBySlug = new Map(assets.map((a) => [a.vehicleSlug, a]));

    return profiles.flatMap((profile) => {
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

  async getModelAssetByVehicleSlug(vehicleSlug: string): Promise<ModelAssetDTO | null> {
    const doc = await ModelAssetModel.findOne({ vehicleSlug }).lean<ModelAssetDTO | null>();
    return doc ?? null;
  }

  async getExperienceProfileByVehicleSlug(
    vehicleSlug: string
  ): Promise<ExperienceProfileDTO | null> {
    const doc = await ExperienceProfileModel.findOne({ vehicleSlug }).lean<ExperienceProfileDTO | null>();
    return doc ?? null;
  }

  async listDiscrepancies(brandSlug?: string): Promise<DiscrepancyNoteDTO[]> {
    const filter = brandSlug ? { brandSlug } : {};
    return DiscrepancyModel.find(filter).lean<DiscrepancyNoteDTO[]>();
  }
}
