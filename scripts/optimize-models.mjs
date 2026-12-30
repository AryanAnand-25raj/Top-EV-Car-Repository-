import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, quantize, textureCompress, weld } from '@gltf-transform/functions';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const DEFAULT_RAW_DIR = path.join(ROOT, 'apps', 'client', 'public', 'models', 'raw');
const DEFAULT_OUT_DIR = path.join(ROOT, 'apps', 'client', 'public', 'models', 'optimized');
const ATTRIBUTION_PATH = path.join(ROOT, 'data', 'model-assets-attribution.json');

const MAX_TEXTURE_SIZE = 2048;

async function tryLoadSharp() {
  try {
    const mod = await import('sharp');
    return mod.default ?? mod;
  } catch {
    return null;
  }
}

async function optimizeSingleGlb(io, inputPath, outputPath, sharpEncoder) {
  const inputBytes = fs.statSync(inputPath).size;
  const document = await io.read(inputPath);

  const transforms = [
    dedup(),
    weld({ tolerance: 0.0001 }),
    quantize({
      quantizePosition: 14,
      quantizeNormal: 10,
      quantizeTexcoord: 12,
    }),
    prune(),
  ];

  const textures = document.getRoot().listTextures();
  let textureStrategy = 'no-embedded-textures';

  if (textures.length > 0 && sharpEncoder) {
    transforms.push(
      textureCompress({
        encoder: sharpEncoder,
        targetFormat: 'webp',
        resize: [MAX_TEXTURE_SIZE, MAX_TEXTURE_SIZE],
      })
    );
    textureStrategy = `webp-resized-max-${MAX_TEXTURE_SIZE}`;
  } else if (textures.length > 0) {
    textureStrategy = `preserved-original-textures-max-${MAX_TEXTURE_SIZE}-policy`;
  }

  await document.transform(...transforms);

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  await io.write(outputPath, document);
  const outputBytes = fs.statSync(outputPath).size;

  const meshCount = document.getRoot().listMeshes().length;
  const materialCount = document.getRoot().listMaterials().length;
  const extensionsUsed = document
    .getRoot()
    .listExtensionsUsed()
    .map((ext) => ext.extensionName);

  return {
    inputFile: path.relative(ROOT, inputPath).replace(/\\/g, '/'),
    outputFile: path.relative(ROOT, outputPath).replace(/\\/g, '/'),
    publicUrl: `/models/optimized/${path.basename(outputPath)}`,
    inputBytes,
    outputBytes,
    savedBytes: inputBytes - outputBytes,
    compressionRatio: Number(((1 - outputBytes / Math.max(inputBytes, 1)) * 100).toFixed(2)),
    meshCount,
    materialCount,
    textureCount: textures.length,
    textureStrategy,
    extensionsUsed,
  };
}

function loadExistingAttribution() {
  if (!fs.existsSync(ATTRIBUTION_PATH)) {
    return { assets: [] };
  }
  return JSON.parse(fs.readFileSync(ATTRIBUTION_PATH, 'utf8'));
}

async function main() {
  if (!fs.existsSync(DEFAULT_RAW_DIR)) {
    console.log('[optimize-models] No raw models directory found; nothing to optimize.');
    return;
  }

  const rawFiles = fs
    .readdirSync(DEFAULT_RAW_DIR)
    .filter((file) => file.toLowerCase().endsWith('.glb'))
    .sort();

  if (rawFiles.length === 0) {
    console.log('[optimize-models] No .glb files found in apps/client/public/models/raw.');
    return;
  }

  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
  const sharpEncoder = await tryLoadSharp();
  const existing = loadExistingAttribution();
  const existingById = new Map((existing.assets || []).map((a) => [a.id, a]));

  const results = [];

  for (const filename of rawFiles) {
    const baseName = filename.replace(/\.glb$/i, '');
    const inputPath = path.join(DEFAULT_RAW_DIR, filename);
    const outputPath = path.join(DEFAULT_OUT_DIR, `${baseName}.opt.glb`);
    const metrics = await optimizeSingleGlb(io, inputPath, outputPath, sharpEncoder);
    results.push(metrics);

    const prior = existingById.get(baseName);
    const attributionRecord = {
      id: baseName,
      source: prior?.source ?? 'procedural-generated-sample',
      creator: prior?.creator ?? 'Top EV Car Repository (Original Procedural Geometry)',
      license: prior?.license ?? 'CC0-1.0',
      redistributionAllowed: prior?.redistributionAllowed ?? true,
      attributionText:
        prior?.attributionText ??
        'Original procedural EV silhouette generated locally via scripts/generate-sample-ev-glb.mjs and optimized with glTF Transform.',
      ...metrics,
      optimizedAt: new Date().toISOString(),
    };
    existingById.set(baseName, attributionRecord);

    console.log(
      `[optimize-models] ${filename} -> ${path.basename(outputPath)} | ${metrics.inputBytes}B -> ${metrics.outputBytes}B (${metrics.compressionRatio}% change) | meshes=${metrics.meshCount}`
    );
  }

  const payload = {
    schemaVersion: '1.0.0',
    pipeline: {
      tool: '@gltf-transform/core + @gltf-transform/functions',
      maxTextureDimension: MAX_TEXTURE_SIZE,
      geometryStrategy: 'dedup + weld + KHR_mesh_quantization + prune',
      textureEncoderAvailable: Boolean(sharpEncoder),
    },
    assets: Array.from(existingById.values()),
  };

  fs.mkdirSync(path.dirname(ATTRIBUTION_PATH), { recursive: true });
  fs.writeFileSync(ATTRIBUTION_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(
    `[optimize-models] updated attribution registry: ${path.relative(ROOT, ATTRIBUTION_PATH)} (${payload.assets.length} asset(s))`
  );
}

main().catch((err) => {
  console.error('[optimize-models] failed:', err);
  process.exit(1);
});
