import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { parseServerEnv } from '../config/env.js';
import { createApp } from '../app.js';
import { buildSeedDataset } from '../seed/build-seed-data.js';
import { InMemoryCatalogRepository } from '../services/catalog.repository.js';
const testEnv = parseServerEnv({
    NODE_ENV: 'test',
    PORT: '4000',
    MONGODB_URI: 'mongodb://127.0.0.1:27017/top-ev-test',
    CORS_ORIGINS: 'http://localhost:5173',
});
const dataset = buildSeedDataset();
const app = createApp({
    env: testEnv,
    getDbState: () => 'connected',
    catalogRepo: new InMemoryCatalogRepository(dataset),
});
describe('Task 6 — Catalog REST API', () => {
    it('6.1 GET /api/brands returns all 21 verified brands with disclaimers & discrepancies', async () => {
        const res = await request(app).get('/api/brands');
        expect(res.status).toBe(200);
        expect(res.body.data).toHaveLength(21);
        expect(res.body.meta.count).toBe(21);
        expect(res.body.meta.disclaimers.header).toBe('Fan project, not linked to the brands.');
        expect(res.body.meta.discrepancies.length).toBeGreaterThanOrEqual(1);
    });
    it('6.2 GET /api/brands/:slug returns brand + vehicles, and 404 on unknown slug', async () => {
        const ok = await request(app).get('/api/brands/mercedes-benz');
        expect(ok.status).toBe(200);
        expect(ok.body.data.slug).toBe('mercedes-benz');
        expect(ok.body.data.vehicles).toHaveLength(4);
        expect(ok.body.meta.discrepancies).toHaveLength(1);
        const missing = await request(app).get('/api/brands/unknown-oem');
        expect(missing.status).toBe(404);
        expect(missing.body.error.code).toBe('BRAND_NOT_FOUND');
        const badSlug = await request(app).get('/api/brands/INVALID_SLUG!');
        expect(badSlug.status).toBe(400);
        expect(badSlug.body.error.code).toBe('VALIDATION_ERROR');
    });
    it('6.3 & 6.5 GET /api/vehicles supports all 51 entries, brand filter (canonical & short alias), featured filter, and search', async () => {
        const all = await request(app).get('/api/vehicles');
        expect(all.status).toBe(200);
        expect(all.body.data).toHaveLength(51);
        const tataShort = await request(app).get('/api/vehicles?brand=tata');
        expect(tataShort.status).toBe(200);
        expect(tataShort.body.data).toHaveLength(7);
        const tataFull = await request(app).get('/api/vehicles?brand=tata-motors');
        expect(tataFull.status).toBe(200);
        expect(tataFull.body.data).toHaveLength(7);
        const featured = await request(app).get('/api/vehicles?featured=true');
        expect(featured.status).toBe(200);
        expect(featured.body.data).toHaveLength(6);
        const searchAlias = await request(app).get('/api/vehicles?search=Ebella');
        expect(searchAlias.status).toBe(200);
        expect(searchAlias.body.data).toHaveLength(1);
        expect(searchAlias.body.data[0].slug).toBe('toyota-urban-cruiser-ev');
    });
    it('6.4 GET /api/vehicles/:slug returns full vehicle with brand, modelAsset, and experienceProfile', async () => {
        const res = await request(app).get('/api/vehicles/porsche-taycan');
        expect(res.status).toBe(200);
        expect(res.body.data.slug).toBe('porsche-taycan');
        expect(res.body.data.brand.slug).toBe('porsche-india');
        expect(res.body.data.modelAsset.vehicleSlug).toBe('porsche-taycan');
        expect(res.body.data.experienceProfile.gearSlot).toBe(2);
        expect(res.body.meta.disclaimers.specifications).toBe('Price, year and mileage are examples.');
        const missing = await request(app).get('/api/vehicles/nonexistent-ev');
        expect(missing.status).toBe(404);
        expect(missing.body.error.code).toBe('VEHICLE_NOT_FOUND');
    });
    it('6.6 GET /api/experience/featured returns 6 ordered gear slots (1..6)', async () => {
        const res = await request(app).get('/api/experience/featured');
        expect(res.status).toBe(200);
        expect(res.body.data).toHaveLength(6);
        expect(res.body.data.map((e) => e.gearSlot)).toEqual([
            1, 2, 3, 4, 5, 6,
        ]);
        expect(res.body.data.map((e) => e.vehicle.slug)).toEqual([
            'hyundai-ioniq-5',
            'porsche-taycan',
            'tesla-model-y',
            'bmw-i4',
            'byd-seal',
            'kia-ev6',
        ]);
    });
    it('6.7 GET /api/model-assets/:vehicleSlug returns attribution metadata or 404', async () => {
        const res = await request(app).get('/api/model-assets/hyundai-ioniq-5');
        expect(res.status).toBe(200);
        expect(res.body.data.vehicleSlug).toBe('hyundai-ioniq-5');
        expect(res.body.data.creator).toBeTruthy();
        expect(res.body.data.license).toBeTruthy();
        expect(res.body.data.attributionText).toBeTruthy();
        const missing = await request(app).get('/api/model-assets/not-a-car');
        expect(missing.status).toBe(404);
        expect(missing.body.error.code).toBe('MODEL_ASSET_NOT_FOUND');
    });
});
