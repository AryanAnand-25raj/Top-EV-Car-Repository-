import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { brandSchema, discrepancyNoteSchema, experienceProfileSchema, modelAssetSchema, vehicleSchema, } from '@top-ev/shared';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_MANIFEST_PATH = path.resolve(__dirname, '../../../../data/verified-catalog-manifest.json');
const PROVISIONAL_FEATURED_SLOTS = [
    {
        vehicleSlug: 'hyundai-ioniq-5',
        gearSlot: 1,
        transitionColor: '#38BDF8',
        showroomPosition: [-7.5, 0, -2.5],
        illustrativeRarity: 'Dedicated E-GMP 800V Indian CKD assembly (illustrative display)',
        illustrativeMileage: '1,240 km (example odometer)',
        sketchfabCandidateRef: 'https://sketchfab.com/3d-models/2022-hyundaiioniq5-b2fca33744e44313b2330044b4b87d01',
        detailChapters: [
            {
                id: 'ioniq5-pixel-lamps',
                part: 'Lighting Signature',
                caption: 'Parametric pixel LED geometry across nose and tail.',
                cameraPosition: [2.6, 1.05, 3.1],
                cameraTarget: [0.2, 0.72, 1.65],
                provenance: 'legacy-verified',
            },
            {
                id: 'ioniq5-wheelbase',
                part: 'E-GMP Silhouette',
                caption: 'Long flat-floor electric wheelbase built on 800V architecture.',
                cameraPosition: [4.2, 1.25, 0.3],
                cameraTarget: [0, 0.65, 0],
                provenance: 'legacy-verified',
            },
            {
                id: 'ioniq5-profile',
                part: 'Clamshell Hood & Rear',
                caption: 'Clean creases. Zero tailpipes. Pure electric proportion.',
                cameraPosition: [-3.1, 1.35, -2.8],
                cameraTarget: [0, 0.75, -0.4],
                provenance: 'legacy-verified',
            },
        ],
    },
    {
        vehicleSlug: 'porsche-taycan',
        gearSlot: 2,
        transitionColor: '#D5001C',
        showroomPosition: [-4.5, 0, -3.5],
        illustrativeRarity: '800V Electric Sports Saloon (illustrative display)',
        illustrativeMileage: '890 km (example odometer)',
        sketchfabCandidateRef: 'https://sketchfab.com/3d-models/porshe-taycan-c6004141452e4d3ab048bf0fee52666d',
        detailChapters: [
            {
                id: 'taycan-headlamps',
                part: 'Front Matrix LEDs',
                caption: 'Four-point LED light signature sculpted into air curtains.',
                cameraPosition: [2.4, 0.92, 3.0],
                cameraTarget: [0.2, 0.6, 1.7],
                provenance: 'legacy-verified',
            },
            {
                id: 'taycan-flyline',
                part: 'Flyline Roof',
                caption: 'Low-slung sports-car roofline shaped for aerodynamic efficiency.',
                cameraPosition: [4.1, 1.1, 0.2],
                cameraTarget: [0, 0.58, 0],
                provenance: 'legacy-verified',
            },
            {
                id: 'taycan-rear-strip',
                part: 'Rear Light Bar',
                caption: 'One continuous light band, edge to edge.',
                cameraPosition: [0.1, 1.1, -3.4],
                cameraTarget: [0, 0.68, -1.6],
                provenance: 'legacy-verified',
            },
        ],
    },
    {
        vehicleSlug: 'tesla-model-y',
        gearSlot: 3,
        transitionColor: '#E11D48',
        showroomPosition: [-1.5, 0, -4.0],
        illustrativeRarity: 'Direct-to-driver India EV lineup entry (illustrative display)',
        illustrativeMileage: '2,150 km (example odometer)',
        sketchfabCandidateRef: 'https://sketchfab.com/3d-models/tesla-model-y-2021-c0a86cac582d4b33aba0fb1b1912d970',
        detailChapters: [
            {
                id: 'modely-aero-nose',
                part: 'Minimalist Front Fascia',
                caption: 'Grille-free nose engineered for low drag across highway range.',
                cameraPosition: [2.5, 1.1, 3.0],
                cameraTarget: [0, 0.7, 1.55],
                provenance: 'legacy-verified',
            },
            {
                id: 'modely-glass-roof',
                part: 'Panoramic Glass Canopy',
                caption: 'Continuous tinted glass roof opening the cabin to sky.',
                cameraPosition: [3.2, 2.25, 1.4],
                cameraTarget: [0, 1.05, 0],
                provenance: 'legacy-verified',
            },
            {
                id: 'modely-fastback',
                part: 'Fastback Tail',
                caption: 'Tapered fastback profile balancing airflow and cargo volume.',
                cameraPosition: [-2.8, 1.25, -3.0],
                cameraTarget: [0, 0.78, -0.5],
                provenance: 'legacy-verified',
            },
        ],
    },
    {
        vehicleSlug: 'bmw-i4',
        gearSlot: 4,
        transitionColor: '#1C69D4',
        showroomPosition: [1.5, 0, -4.0],
        illustrativeRarity: 'Fifth-generation eDrive Gran Coupé (illustrative display)',
        illustrativeMileage: '1,680 km (example odometer)',
        sketchfabCandidateRef: 'https://sketchfab.com/3d-models/2022-bmw-i4-7b3f0ead6c6146f7a26450bca78b81ff',
        detailChapters: [
            {
                id: 'bmwi4-front',
                part: 'Sensor-Integrated Kidney Panel',
                caption: 'Closed aerodynamic front panel housing driver-assistance sensors.',
                cameraPosition: [2.4, 0.98, 3.1],
                cameraTarget: [0, 0.64, 1.65],
                provenance: 'legacy-verified',
            },
            {
                id: 'bmwi4-silhouette',
                part: 'Gran Coupé Proportions',
                caption: 'Frameless doors and low battery center of gravity.',
                cameraPosition: [4.2, 1.12, 0.1],
                cameraTarget: [0, 0.62, 0],
                provenance: 'legacy-verified',
            },
            {
                id: 'bmwi4-diffuser',
                part: 'Blue-Accented Rear Diffuser',
                caption: 'Sculpted rear aero elements framing silent electric torque.',
                cameraPosition: [-2.7, 1.05, -3.0],
                cameraTarget: [0, 0.64, -1.2],
                provenance: 'legacy-verified',
            },
        ],
    },
    {
        vehicleSlug: 'byd-seal',
        gearSlot: 5,
        transitionColor: '#0EA5E9',
        showroomPosition: [4.5, 0, -3.5],
        illustrativeRarity: 'Cell-to-Body Blade Battery Sedan (illustrative display)',
        illustrativeMileage: '1,420 km (example odometer)',
        sketchfabCandidateRef: 'https://sketchfab.com/3d-models/2024-byd-seal-performance-awd-96ec5c34852f4c3090a755d4445f5e98',
        detailChapters: [
            {
                id: 'seal-ocean-x',
                part: 'Ocean X Front Face',
                caption: 'Double-U LED headlamps and ripple accents carved into the bumper.',
                cameraPosition: [2.5, 0.95, 3.0],
                cameraTarget: [0, 0.62, 1.65],
                provenance: 'legacy-verified',
            },
            {
                id: 'seal-ctb',
                part: 'Cell-to-Body Platform',
                caption: 'Blade LFP battery integrated structurally into the chassis floor.',
                cameraPosition: [4.1, 1.05, 0.3],
                cameraTarget: [0, 0.56, 0],
                provenance: 'legacy-verified',
            },
            {
                id: 'seal-tail',
                part: 'Dot-Matrix Tail Bar',
                caption: 'Full-width water-droplet LED tail bar across a tapered deck.',
                cameraPosition: [0.3, 1.1, -3.3],
                cameraTarget: [0, 0.66, -1.55],
                provenance: 'legacy-verified',
            },
        ],
    },
    {
        vehicleSlug: 'kia-ev6',
        gearSlot: 6,
        transitionColor: '#14B8A6',
        showroomPosition: [7.5, 0, -2.5],
        illustrativeRarity: '800V Ultra-Fast Charging Crossover (illustrative display)',
        illustrativeMileage: '980 km (example odometer)',
        sketchfabCandidateRef: 'https://sketchfab.com/3d-models/kia-ev6-49eff30492bb4f8e875f378b41589c26',
        detailChapters: [
            {
                id: 'ev6-tiger-face',
                part: 'Digital Tiger Face',
                caption: 'Angular daytime running lights framing a low electric nose.',
                cameraPosition: [2.6, 1.0, 3.0],
                cameraTarget: [0, 0.68, 1.6],
                provenance: 'legacy-verified',
            },
            {
                id: 'ev6-character-line',
                part: 'Rising Side Character Line',
                caption: 'Swept lower crease rising seamlessly into the rear LED spoiler.',
                cameraPosition: [4.2, 1.18, -0.2],
                cameraTarget: [0, 0.66, 0],
                provenance: 'legacy-verified',
            },
            {
                id: 'ev6-rear-arch',
                part: 'Wrap-Around Rear Cluster',
                caption: 'Architectural rear light arch engineered for high-speed stability.',
                cameraPosition: [-2.8, 1.15, -3.1],
                cameraTarget: [0, 0.72, -1.2],
                provenance: 'legacy-verified',
            },
        ],
    },
];
export function buildSeedDataset(manifestPath = DEFAULT_MANIFEST_PATH) {
    const raw = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const brands = raw.brands.map((entry) => {
        const record = entry;
        const hasMismatch = record.slug === 'mercedes-benz'
            ? {
                status: 'needs-review',
                verificationNotes: [
                    'Legacy summary states 5 EQ body styles while verified registry contains 4 model objects (EQS Sedan, EQA, EQB, EQE SUV). No 5th model invented.',
                ],
            }
            : { status: 'verified', verificationNotes: [] };
        return brandSchema.parse({
            ...record,
            ...hasMismatch,
        });
    });
    const brandMap = new Map(brands.map((b) => [b.slug, b]));
    const featuredMap = new Map(PROVISIONAL_FEATURED_SLOTS.map((f) => [f.vehicleSlug, f]));
    const vehicles = [];
    const modelAssets = [];
    const experienceProfiles = [];
    for (const rawVehicle of raw.vehicles) {
        const slug = String(rawVehicle.slug);
        const brandSlug = String(rawVehicle.brandSlug);
        const brand = brandMap.get(brandSlug);
        const featuredCfg = featuredMap.get(slug);
        const legacyDisplay = (rawVehicle.display || {});
        const defaultChapters = [
            {
                id: `${slug}-silhouette`,
                part: 'Exterior Profile',
                caption: `${String(rawVehicle.brandName)} ${String(rawVehicle.name)} (${String(rawVehicle.bodyStyle || 'EV')}).`,
                cameraPosition: [3.6, 1.25, 2.6],
                cameraTarget: [0, 0.65, 0],
                provenance: 'legacy-verified',
            },
            {
                id: `${slug}-powertrain`,
                part: 'Electric Architecture',
                caption: rawVehicle.rangeKm !== null && rawVehicle.rangeKm !== undefined
                    ? `Claimed range up to ${String(rawVehicle.rangeKm)} km (see spec sheet for test cycle).`
                    : 'All-electric powertrain specifications preserved from audited source catalog.',
                cameraPosition: [-3.4, 1.35, -2.5],
                cameraTarget: [0, 0.65, 0],
                provenance: 'legacy-verified',
            },
        ];
        const vehicle = vehicleSchema.parse({
            ...rawVehicle,
            display: {
                rarity: featuredCfg ? featuredCfg.illustrativeRarity : null,
                mileageExample: featuredCfg ? featuredCfg.illustrativeMileage : null,
                priceExample: typeof legacyDisplay.priceExample === 'string'
                    ? legacyDisplay.priceExample
                    : null,
                heroCaption: typeof legacyDisplay.heroCaption === 'string'
                    ? legacyDisplay.heroCaption
                    : `${brand?.evBrand || String(rawVehicle.brandName)} — ${String(rawVehicle.name)}`,
                isIllustrative: Boolean(featuredCfg),
            },
            detailChapters: featuredCfg ? featuredCfg.detailChapters : defaultChapters,
            modelAssetSlug: slug,
            verifiedFromLegacy: true,
            provenance: 'legacy-verified',
            status: brandSlug === 'mercedes-benz' ? 'needs-review' : 'verified',
        });
        vehicles.push(vehicle);
        modelAssets.push(modelAssetSchema.parse({
            vehicleSlug: slug,
            source: 'procedural-fallback',
            sourcePage: featuredCfg?.sketchfabCandidateRef,
            creator: 'Top EV Car Repository (Procedural EV Geometry)',
            license: 'MIT (Original Procedural Fallback)',
            attributionText: featuredCfg
                ? `Original procedural PBR vehicle geometry for ${vehicle.name}. Optional third-party GLB candidate (${featuredCfg.sketchfabCandidateRef}) requires user download & license re-verification before bundling.`
                : `Original procedural PBR vehicle geometry for ${vehicle.name}.`,
            redistributionAllowed: true,
            provenance: 'illustrative',
            status: 'verified',
        }));
        if (featuredCfg) {
            experienceProfiles.push(experienceProfileSchema.parse({
                vehicleSlug: slug,
                gearSlot: featuredCfg.gearSlot,
                transitionColor: featuredCfg.transitionColor,
                showroomPosition: featuredCfg.showroomPosition,
                featured: true,
                cameraKeyframes: [
                    {
                        id: 'hero-entry',
                        progress: 0,
                        position: [4.8, 1.45, 5.4],
                        target: [0, 0.72, 0],
                        fov: 38,
                    },
                    {
                        id: 'detail-sweep',
                        progress: 0.42,
                        position: [2.8, 1.05, 3.2],
                        target: [0, 0.68, 0.5],
                        fov: 34,
                    },
                    {
                        id: 'tunnel-exit',
                        progress: 0.72,
                        position: [0, 3.8, 6.2],
                        target: [0, 0.4, -3.5],
                        fov: 44,
                    },
                    {
                        id: 'showroom-settle',
                        progress: 1,
                        position: [0, 4.2, 10.5],
                        target: [0, 0.6, -2.5],
                        fov: 40,
                    },
                ],
                provenance: 'illustrative',
                status: 'verified',
            }));
        }
    }
    const discrepancies = (raw.discrepancies || []).map((d) => discrepancyNoteSchema.parse(d));
    return {
        brands,
        vehicles,
        modelAssets,
        experienceProfiles,
        discrepancies,
    };
}
