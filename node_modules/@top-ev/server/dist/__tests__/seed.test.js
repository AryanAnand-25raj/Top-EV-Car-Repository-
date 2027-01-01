import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { buildSeedDataset } from '../seed/build-seed-data.js';
import { BrandModel, DiscrepancyModel, ExperienceProfileModel, ModelAssetModel, VehicleModel, } from '../models/index.js';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MANIFEST_PATH = path.resolve(__dirname, '../../../../data/verified-catalog-manifest.json');
describe('Task 5 — Seed dataset parity, provenance & Mongoose validation', () => {
    const dataset = buildSeedDataset(MANIFEST_PATH);
    const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
    it('seeds all 21 brands and 51 verified vehicles matching the frozen manifest', () => {
        expect(dataset.brands).toHaveLength(21);
        expect(dataset.vehicles).toHaveLength(51);
        expect(dataset.modelAssets).toHaveLength(51);
        expect(dataset.experienceProfiles).toHaveLength(6);
        const seededBrandSlugs = dataset.brands.map((b) => b.slug);
        expect(seededBrandSlugs).toEqual(manifest.brands.map((b) => b.slug));
        const seededVehicleSlugs = dataset.vehicles.map((v) => v.slug);
        expect(seededVehicleSlugs).toEqual(manifest.vehicles.map((v) => v.slug));
    });
    it('preserves exact source spelling and aliases without silent renames', () => {
        const bySlug = new Map(dataset.vehicles.map((v) => [v.slug, v]));
        expect(bySlug.get('tata-curvv-ev')?.name).toBe('Curvv.ev (Series X)');
        expect(bySlug.get('tata-curvv-ev')?.aliases).toContain('Series X');
        expect(bySlug.get('citroen-ec3')?.name).toBe('Citroën ëC3');
        expect(bySlug.get('toyota-urban-cruiser-ev')?.name).toBe('Urban Cruiser EV (Ebella)');
        expect(bySlug.get('toyota-urban-cruiser-ev')?.aliases).toContain('Ebella');
    });
    it('seeds the Mercedes discrepancy note and preserves exactly 4 Mercedes models', () => {
        const mercVehicles = dataset.vehicles.filter((v) => v.brandSlug === 'mercedes-benz');
        expect(mercVehicles).toHaveLength(4);
        expect(dataset.discrepancies.some((d) => d.id === 'mercedes-benz-model-count-mismatch')).toBe(true);
    });
    it('flags illustrative display fields and uses zero ICE captions on EVs', () => {
        const featuredSlugs = new Set(dataset.experienceProfiles.map((p) => p.vehicleSlug));
        const slots = dataset.experienceProfiles.map((p) => p.gearSlot).sort();
        expect(slots).toEqual([1, 2, 3, 4, 5, 6]);
        for (const v of dataset.vehicles) {
            if (featuredSlugs.has(v.slug)) {
                expect(v.display.isIllustrative).toBe(true);
            }
            else {
                expect(v.display.isIllustrative).toBe(false);
            }
            for (const ch of v.detailChapters) {
                expect(ch.caption).not.toMatch(/\b(turbos?|litres?|cylinders?|v8|v12|w16)\b/i);
            }
        }
    });
    it('validates every seeded record cleanly against Mongoose schemas', () => {
        for (const b of dataset.brands) {
            expect(new BrandModel(b).validateSync()).toBeUndefined();
        }
        for (const v of dataset.vehicles) {
            expect(new VehicleModel(v).validateSync()).toBeUndefined();
        }
        for (const a of dataset.modelAssets) {
            expect(new ModelAssetModel(a).validateSync()).toBeUndefined();
        }
        for (const p of dataset.experienceProfiles) {
            expect(new ExperienceProfileModel(p).validateSync()).toBeUndefined();
        }
        for (const d of dataset.discrepancies) {
            expect(new DiscrepancyModel(d).validateSync()).toBeUndefined();
        }
    });
});
