import { Router } from 'express';
import type { CatalogRepository } from '../services/catalog.repository.js';
import { createCatalogController } from '../controllers/catalog.controller.js';

export function createCatalogRouter(repo: CatalogRepository): Router {
  const router = Router();
  const ctrl = createCatalogController(repo);

  router.get('/brands', ctrl.listBrands);
  router.get('/brands/:slug', ctrl.getBrandBySlug);
  router.get('/vehicles', ctrl.listVehicles);
  router.get('/vehicles/:slug', ctrl.getVehicleBySlug);
  router.get('/experience/featured', ctrl.getFeaturedExperience);
  router.get('/model-assets/:vehicleSlug', ctrl.getModelAsset);

  return router;
}
