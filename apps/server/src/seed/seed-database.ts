import 'dotenv/config';
import { parseServerEnv } from '../config/env.js';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import {
  BrandModel,
  DiscrepancyModel,
  ExperienceProfileModel,
  ModelAssetModel,
  VehicleModel,
} from '../models/index.js';
import { buildSeedDataset, type SeedDataset } from './build-seed-data.js';

export async function seedMongoDatabase(dataset: SeedDataset): Promise<{
  brands: number;
  vehicles: number;
  modelAssets: number;
  experienceProfiles: number;
  discrepancies: number;
}> {
  const brandIdBySlug = new Map<string, unknown>();

  for (const brand of dataset.brands) {
    const doc = await BrandModel.findOneAndUpdate(
      { slug: brand.slug },
      { $set: brand },
      { upsert: true, new: true, runValidators: true }
    );
    brandIdBySlug.set(brand.slug, doc._id);
  }

  const vehicleIdBySlug = new Map<string, unknown>();

  for (const vehicle of dataset.vehicles) {
    const doc = await VehicleModel.findOneAndUpdate(
      { slug: vehicle.slug },
      {
        $set: {
          ...vehicle,
          brandId: brandIdBySlug.get(vehicle.brandSlug),
        },
      },
      { upsert: true, new: true, runValidators: true }
    );
    vehicleIdBySlug.set(vehicle.slug, doc._id);
  }

  for (const asset of dataset.modelAssets) {
    const doc = await ModelAssetModel.findOneAndUpdate(
      { vehicleSlug: asset.vehicleSlug },
      {
        $set: {
          ...asset,
          vehicleId: vehicleIdBySlug.get(asset.vehicleSlug),
        },
      },
      { upsert: true, new: true, runValidators: true }
    );
    await VehicleModel.updateOne(
      { slug: asset.vehicleSlug },
      { $set: { modelAssetId: doc._id } }
    );
  }

  for (const profile of dataset.experienceProfiles) {
    await ExperienceProfileModel.findOneAndUpdate(
      { vehicleSlug: profile.vehicleSlug },
      {
        $set: {
          ...profile,
          vehicleId: vehicleIdBySlug.get(profile.vehicleSlug),
        },
      },
      { upsert: true, new: true, runValidators: true }
    );
  }

  for (const note of dataset.discrepancies) {
    await DiscrepancyModel.findOneAndUpdate(
      { id: note.id },
      { $set: note },
      { upsert: true, new: true, runValidators: true }
    );
  }

  return {
    brands: dataset.brands.length,
    vehicles: dataset.vehicles.length,
    modelAssets: dataset.modelAssets.length,
    experienceProfiles: dataset.experienceProfiles.length,
    discrepancies: dataset.discrepancies.length,
  };
}

const isMainModule =
  process.argv[1] &&
  (process.argv[1].endsWith('seed-database.ts') ||
    process.argv[1].endsWith('seed-database.js'));

if (isMainModule) {
  (async () => {
    const env = parseServerEnv(process.env);
    const dataset = buildSeedDataset();
    await connectDatabase(env.MONGODB_URI);
    try {
      const counts = await seedMongoDatabase(dataset);
      console.log('[top-ev-seed] seeded MongoDB successfully:', JSON.stringify(counts));
    } finally {
      await disconnectDatabase();
    }
  })().catch((err) => {
    console.error('[top-ev-seed] failed:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
