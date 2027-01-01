import { describe, expect, it } from 'vitest';
import { BrandModel, ExperienceProfileModel, ModelAssetModel, VehicleModel, } from '../models/index.js';
describe('Mongoose domain model validation', () => {
    it('accepts valid Brand document and rejects invalid hex theme', () => {
        const valid = new BrandModel({
            slug: 'tata-motors',
            brandKey: 'tata-ev',
            name: 'Tata Motors',
            evBrand: 'TATA.ev',
            theme: { primary: '#00D2C1', accent: '#2CE6D6' },
            modelCount: 7,
            provenance: 'legacy-verified',
            status: 'verified',
        });
        expect(valid.validateSync()).toBeUndefined();
        const invalid = new BrandModel({
            slug: 'BAD SLUG',
            brandKey: 'tata-ev',
            name: 'Tata Motors',
            evBrand: 'TATA.ev',
            theme: { primary: 'not-a-hex', accent: '#2CE6D6' },
        });
        expect(invalid.validateSync()).toBeDefined();
    });
    it('accepts valid Vehicle document and rejects negative rangeKm', () => {
        const valid = new VehicleModel({
            slug: 'byd-seal',
            legacyId: 'seal',
            brandSlug: 'byd-india',
            brandName: 'BYD India',
            name: 'BYD Seal',
            bodyStyle: 'Electric Sedan',
            rangeKm: 650,
            batteryKwh: 82.56,
            legacyDetails: {
                image: 'assets/images/byd-seal.jpg',
                imageAlt: 'BYD Seal',
            },
            verifiedFromLegacy: true,
            provenance: 'legacy-verified',
        });
        expect(valid.validateSync()).toBeUndefined();
        const invalid = new VehicleModel({
            slug: 'byd-seal',
            legacyId: 'seal',
            brandSlug: 'byd-india',
            brandName: 'BYD India',
            name: 'BYD Seal',
            bodyStyle: 'Electric Sedan',
            rangeKm: -50,
            legacyDetails: {
                image: 'assets/images/byd-seal.jpg',
                imageAlt: 'BYD Seal',
            },
        });
        expect(invalid.validateSync()).toBeDefined();
    });
    it('validates ModelAsset provenance and rejects unsupported sources', () => {
        const valid = new ModelAssetModel({
            vehicleSlug: 'hyundai-ioniq-5',
            source: 'procedural-fallback',
            creator: 'Procedural EV Studio',
            license: 'MIT',
            attributionText: 'Procedural silhouette generated locally',
            redistributionAllowed: true,
        });
        expect(valid.validateSync()).toBeUndefined();
        const invalid = new ModelAssetModel({
            vehicleSlug: 'hyundai-ioniq-5',
            source: 'scraped-unknown',
            creator: 'Anon',
            license: 'None',
            attributionText: 'Invalid',
        });
        expect(invalid.validateSync()).toBeDefined();
    });
    it('validates ExperienceProfile gearSlot 1..6 and rejects invalid slot 9', () => {
        const valid = new ExperienceProfileModel({
            vehicleSlug: 'kia-ev6',
            gearSlot: 6,
            transitionColor: '#00C4B4',
            showroomPosition: [6, 0, -2],
            featured: true,
        });
        expect(valid.validateSync()).toBeUndefined();
        const invalid = new ExperienceProfileModel({
            vehicleSlug: 'kia-ev6',
            gearSlot: 9,
            transitionColor: '#00C4B4',
        });
        expect(invalid.validateSync()).toBeDefined();
    });
});
