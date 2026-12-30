import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSeedDataset } from '../apps/server/dist/seed/build-seed-data.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OUTPUT_PATH = path.join(ROOT, 'apps', 'client', 'src', 'data', 'catalog-snapshot.json');

const dataset = buildSeedDataset();
fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(dataset, null, 2)}\n`, 'utf8');

console.log(
  `[export-client-catalog] wrote ${dataset.brands.length} brands, ${dataset.vehicles.length} vehicles, ${dataset.experienceProfiles.length} featured profiles to ${path.relative(ROOT, OUTPUT_PATH)}`
);
