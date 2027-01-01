import { describe, expect, it } from 'vitest';
import { brandSchema, experienceProfileSchema, MANDATORY_DISCLAIMERS, modelAssetSchema, vehicleSchema, } from '../index.js';
describe('@top-ev/shared Zod domain schemas', () => {
    it('exports verbatim mandatory disclaimers', () => {
        expect(MANDATORY_DISCLAIMERS.header).toBe('Fan project, not linked to the brands.');
        expect(MANDATORY_DISCLAIMERS.specifications).toBe('Price, year and mileage are examples.');
    });
    it('validates a well-formed Brand record', () => {
        const parsed = brandSchema.parse({
            slug: 'tata-motors',
            brandKey: 'tata-ev',
            name: 'Tata Motors',
            evBrand: 'TATA.ev',
            theme: { primary: '#00D2C1', accent: '#2CE6D6' },
            modelCount: 7,
            provenance: 'legacy-verified',
            status: 'verified',
        });
        expect(parsed.slug).toBe('tata-motors');
        expect(parsed.theme.primary).toBe('#00D2C1');
    });
    it('rejects invalid Brand slug and non-hex theme colors', () => {
        expect(() => brandSchema.parse({
            slug: 'Tata Motors!',
            brandKey: 'tata-ev',
            name: 'Tata Motors',
            evBrand: 'TATA.ev',
            theme: { primary: 'cyan', accent: '#2CE6D6' },
        })).toThrow();
    });
    it('validates a Vehicle record with null numeric fields and provenance', () => {
        const parsed = vehicleSchema.parse({
            slug: 'tata-sierra-ev',
            legacyId: 'sierra-ev',
            brandSlug: 'tata-motors',
            brandName: 'Tata Motors',
            name: 'Sierra.ev',
            bodyStyle: 'SUV',
            rangeKm: null,
            powerKw: null,
            batteryKwh: null,
            acceleration0100: null,
            topSpeedKph: null,
            display: {
                rarity: null,
                mileageExample: null,
                priceExample: 'From ₹18.79 lakh ex-showroom',
                heroCaption: 'TATA.ev — Sierra.ev',
                isIllustrative: false,
            },
            legacyDetails: {
                image: 'assets/images/tata-sierra-ev.jpg',
                imageAlt: 'Tata Sierra exterior view',
            },
            verifiedFromLegacy: true,
            provenance: 'legacy-verified',
        });
        expect(parsed.rangeKm).toBeNull();
        expect(parsed.verifiedFromLegacy).toBe(true);
    });
    it('rejects negative numeric vehicle specs', () => {
        expect(() => vehicleSchema.parse({
            slug: 'tata-nexon-ev',
            legacyId: 'nexon-ev',
            brandSlug: 'tata-motors',
            brandName: 'Tata Motors',
            name: 'Nexon.ev',
            bodyStyle: 'Compact SUV',
            rangeKm: -100,
            display: {},
            legacyDetails: {
                image: 'assets/images/tata-nexon-ev.jpg',
                imageAlt: 'Tata Nexon.ev',
            },
        })).toThrow();
    });
    it('validates ModelAsset and rejects missing attribution', () => {
        const valid = modelAssetSchema.parse({
            vehicleSlug: 'hyundai-ioniq-5',
            source: 'procedural-fallback',
            creator: 'Procedural EV Silhouette Generator',
            license: 'MIT (Project Original)',
            attributionText: 'Procedural 3D silhouette generated locally; no third-party GLB bundled.',
            redistributionAllowed: true,
        });
        expect(valid.redistributionAllowed).toBe(true);
        expect(() => modelAssetSchema.parse({
            vehicleSlug: 'hyundai-ioniq-5',
            source: 'sketchfab',
            creator: '',
            license: '',
            attributionText: '',
        })).toThrow();
    });
    it('validates ExperienceProfile gear slots 1..6 and rejects out-of-range slots', () => {
        const valid = experienceProfileSchema.parse({
            vehicleSlug: 'porsche-taycan',
            gearSlot: 2,
            transitionColor: '#D5001C',
            featured: true,
        });
        expect(valid.gearSlot).toBe(2);
        expect(() => experienceProfileSchema.parse({
            vehicleSlug: 'porsche-taycan',
            gearSlot: 7,
            transitionColor: '#D5001C',
        })).toThrow();
    });
});
