import { MANDATORY_DISCLAIMERS, slugSchema, vehicleListQuerySchema, } from '@top-ev/shared';
import { AppError } from '../middleware/error-handler.js';
export function createCatalogController(repo) {
    return {
        async listBrands(_req, res, next) {
            try {
                const [brands, discrepancies] = await Promise.all([
                    repo.listBrands(),
                    repo.listDiscrepancies(),
                ]);
                res.status(200).json({
                    data: brands,
                    meta: {
                        count: brands.length,
                        disclaimers: MANDATORY_DISCLAIMERS,
                        discrepancies,
                    },
                });
            }
            catch (err) {
                next(err);
            }
        },
        async getBrandBySlug(req, res, next) {
            try {
                const slug = slugSchema.parse(req.params.slug);
                const brand = await repo.getBrandBySlug(slug);
                if (!brand) {
                    throw new AppError(404, 'BRAND_NOT_FOUND', `Brand "${slug}" was not found.`);
                }
                const [vehicles, discrepancies] = await Promise.all([
                    repo.listVehicles({ brand: brand.slug }),
                    repo.listDiscrepancies(brand.slug),
                ]);
                res.status(200).json({
                    data: {
                        ...brand,
                        vehicles,
                    },
                    meta: {
                        vehicleCount: vehicles.length,
                        disclaimers: MANDATORY_DISCLAIMERS,
                        discrepancies,
                    },
                });
            }
            catch (err) {
                next(err);
            }
        },
        async listVehicles(req, res, next) {
            try {
                const parsed = vehicleListQuerySchema.parse(req.query);
                const vehicles = await repo.listVehicles({
                    brand: parsed.brand,
                    featured: parsed.featured === undefined ? undefined : parsed.featured === 'true',
                    search: parsed.search,
                });
                res.status(200).json({
                    data: vehicles,
                    meta: {
                        count: vehicles.length,
                        filters: parsed,
                        disclaimers: MANDATORY_DISCLAIMERS,
                    },
                });
            }
            catch (err) {
                next(err);
            }
        },
        async getVehicleBySlug(req, res, next) {
            try {
                const slug = slugSchema.parse(req.params.slug);
                const vehicle = await repo.getVehicleBySlug(slug);
                if (!vehicle) {
                    throw new AppError(404, 'VEHICLE_NOT_FOUND', `Vehicle "${slug}" was not found.`);
                }
                const [brand, modelAsset, experienceProfile, discrepancies] = await Promise.all([
                    repo.getBrandBySlug(vehicle.brandSlug),
                    repo.getModelAssetByVehicleSlug(vehicle.slug),
                    repo.getExperienceProfileByVehicleSlug(vehicle.slug),
                    repo.listDiscrepancies(vehicle.brandSlug),
                ]);
                res.status(200).json({
                    data: {
                        ...vehicle,
                        brand,
                        modelAsset,
                        experienceProfile,
                    },
                    meta: {
                        disclaimers: MANDATORY_DISCLAIMERS,
                        discrepancies,
                    },
                });
            }
            catch (err) {
                next(err);
            }
        },
        async getFeaturedExperience(_req, res, next) {
            try {
                const entries = await repo.getFeaturedExperience();
                res.status(200).json({
                    data: entries,
                    meta: {
                        count: entries.length,
                        disclaimers: MANDATORY_DISCLAIMERS,
                    },
                });
            }
            catch (err) {
                next(err);
            }
        },
        async getModelAsset(req, res, next) {
            try {
                const vehicleSlug = slugSchema.parse(req.params.vehicleSlug);
                const asset = await repo.getModelAssetByVehicleSlug(vehicleSlug);
                if (!asset) {
                    throw new AppError(404, 'MODEL_ASSET_NOT_FOUND', `Model asset for vehicle "${vehicleSlug}" was not found.`);
                }
                res.status(200).json({
                    data: asset,
                    meta: {
                        disclaimers: MANDATORY_DISCLAIMERS,
                    },
                });
            }
            catch (err) {
                next(err);
            }
        },
    };
}
