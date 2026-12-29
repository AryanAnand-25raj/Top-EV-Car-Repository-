import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const MANIFEST_PATH = path.join(ROOT, 'data', 'verified-catalog-manifest.json');
const LEGACY_DIR = path.join(ROOT, 'legacy-static');
const TATA_JSON_PATH = path.join(LEGACY_DIR, 'data', 'brands', 'tata.json');
const TATA_HTML_PATH = path.join(LEGACY_DIR, 'tata-motors-ev.html');
const BRANDS_JS_PATH = path.join(LEGACY_DIR, 'assets', 'js', 'brands-data.js');

function assert(condition, message) {
  if (!condition) {
    throw new Error(`CATALOG VALIDATION FAILED: ${message}`);
  }
}

function main() {
  assert(fs.existsSync(MANIFEST_PATH), `Missing manifest at ${MANIFEST_PATH}`);
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));

  // 1. Verify verbatim disclaimers
  assert(
    manifest.disclaimers?.header === 'Fan project, not linked to the brands.',
    'Header disclaimer does not match required verbatim string'
  );
  assert(
    manifest.disclaimers?.specifications === 'Price, year and mileage are examples.',
    'Specifications disclaimer does not match required verbatim string'
  );

  // 2. Verify provenance conventions exist
  assert(
    Boolean(manifest.fieldConventions?.provenanceLevels?.['legacy-verified']) &&
      Boolean(manifest.fieldConventions?.provenanceLevels?.illustrative),
    'Missing verified-vs-illustrative field conventions'
  );

  // 3. Re-read ground-truth legacy files directly
  const tataJson = JSON.parse(fs.readFileSync(TATA_JSON_PATH, 'utf8'));
  const tataHtml = fs.readFileSync(TATA_HTML_PATH, 'utf8');
  const tataHtmlIds = [...tataHtml.matchAll(/id="model-([a-z0-9-]+)"/gi)].map((m) => m[1]);

  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(BRANDS_JS_PATH, 'utf8'), sandbox);
  const registry = sandbox.window.SiteBrandsData || sandbox.SiteBrandsData;

  const expectedBrandSlugs = ['tata-motors', ...Object.keys(registry)];
  const expectedModels = [
    ...tataJson.models.map((m) => ({ brandSlug: 'tata-motors', legacyId: m.id, name: m.name })),
    ...Object.entries(registry).flatMap(([slug, b]) =>
      b.models.map((m) => ({ brandSlug: slug, legacyId: m.id, name: m.name }))
    ),
  ];

  // 4. Confirm 21 brands & 51 models with zero omissions
  assert(manifest.brands.length === 21, `Expected 21 brands, got ${manifest.brands.length}`);
  assert(expectedBrandSlugs.length === 21, `Expected 21 legacy source brands, got ${expectedBrandSlugs.length}`);
  assert(manifest.vehicles.length === 51, `Expected 51 vehicles, got ${manifest.vehicles.length}`);
  assert(expectedModels.length === 51, `Expected 51 legacy source models, got ${expectedModels.length}`);
  assert(tataHtmlIds.length === 7, `Expected 7 Tata HTML models, got ${tataHtmlIds.length}`);

  const manifestBrandSlugs = new Set(manifest.brands.map((b) => b.slug));
  for (const slug of expectedBrandSlugs) {
    assert(manifestBrandSlugs.has(slug), `Brand slug missing from manifest: ${slug}`);
  }

  const manifestVehicleKeys = new Set(
    manifest.vehicles.map((v) => `${v.brandSlug}::${v.legacyId}`)
  );
  const uniqueVehicleSlugs = new Set();

  for (const expected of expectedModels) {
    const key = `${expected.brandSlug}::${expected.legacyId}`;
    assert(manifestVehicleKeys.has(key), `Legacy model omitted from manifest: ${key} (${expected.name})`);
  }

  for (const v of manifest.vehicles) {
    assert(!uniqueVehicleSlugs.has(v.slug), `Duplicate vehicle slug detected: ${v.slug}`);
    uniqueVehicleSlugs.add(v.slug);
    assert(v.verifiedFromLegacy === true, `Vehicle ${v.slug} missing verifiedFromLegacy=true`);
    assert(v.provenance === 'legacy-verified', `Vehicle ${v.slug} missing provenance=legacy-verified`);

    const imgFile = path.join(LEGACY_DIR, v.legacyDetails.image);
    assert(fs.existsSync(imgFile), `Referenced legacy image missing on disk for ${v.slug}: ${v.legacyDetails.image}`);
  }

  // 5. Confirm Mercedes discrepancy is logged and exactly 4 Mercedes models exist
  const mercModels = manifest.vehicles.filter((v) => v.brandSlug === 'mercedes-benz');
  assert(mercModels.length === 4, `Expected 4 verified Mercedes-Benz models (no fabricated 5th), got ${mercModels.length}`);
  const mercDiscrepancy = (manifest.discrepancies || []).find(
    (d) => d.brandSlug === 'mercedes-benz' && d.id.includes('model-count-mismatch')
  );
  assert(Boolean(mercDiscrepancy), 'Missing Mercedes-Benz 5-vs-4 discrepancy record');

  console.log(
    JSON.stringify(
      {
        status: 'PASS',
        verifiedBrands: manifest.brands.length,
        verifiedVehicles: manifest.vehicles.length,
        mercedesVerifiedModels: mercModels.length,
        discrepanciesLogged: manifest.discrepancies.length,
        allLegacyImagesPresent: true,
      },
      null,
      2
    )
  );
}

main();
