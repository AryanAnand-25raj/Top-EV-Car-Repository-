import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { normalizeModel } from '../experience/assets/glb-loader.js';

const REPO_ROOT = path.resolve(process.cwd(), '..', '..');
const OPT_GLB_PATH = path.join(
  REPO_ROOT,
  'apps',
  'client',
  'public',
  'models',
  'optimized',
  'ev-silhouette-sample.opt.glb'
);
const ATTRIBUTION_PATH = path.join(REPO_ROOT, 'data', 'model-assets-attribution.json');

describe('Task 9 — glTF Transform optimization pipeline & attribution verification', () => {
  it('parses the optimized sample GLB cleanly via Three.js GLTFLoader and normalizes its geometry', async () => {
    expect(fs.existsSync(OPT_GLB_PATH)).toBe(true);
    const buffer = fs.readFileSync(OPT_GLB_PATH);
    // Copy into a jsdom-realm ArrayBuffer so GLTFLoader's `data instanceof ArrayBuffer` check succeeds.
    const bytes = new Uint8Array(buffer.byteLength);
    bytes.set(buffer);
    const arrayBuffer = bytes.buffer;

    const loader = new GLTFLoader();
    const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
      loader.parse(arrayBuffer, '', (parsed) => resolve(parsed), reject);
    });

    let meshCount = 0;
    gltf.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) meshCount += 1;
    });
    expect(meshCount).toBeGreaterThanOrEqual(6);

    const normalized = normalizeModel(gltf.scene, 4.65);
    const box = new THREE.Box3().setFromObject(normalized.group);
    const size = new THREE.Vector3();
    box.getSize(size);

    expect(Math.max(size.x, size.z)).toBeCloseTo(4.65, 2);
    expect(box.min.y).toBeCloseTo(0, 2);
  });

  it('records source, creator, and license attribution for every optimized GLB', () => {
    expect(fs.existsSync(ATTRIBUTION_PATH)).toBe(true);
    const manifest = JSON.parse(fs.readFileSync(ATTRIBUTION_PATH, 'utf8')) as {
      assets: Array<{
        id: string;
        source: string;
        creator: string;
        license: string;
        outputBytes: number;
      }>;
    };

    expect(manifest.assets.length).toBeGreaterThanOrEqual(1);
    for (const asset of manifest.assets) {
      expect(asset.creator.length).toBeGreaterThan(0);
      expect(asset.source.length).toBeGreaterThan(0);
      expect(asset.license.length).toBeGreaterThan(0);
      expect(asset.outputBytes).toBeGreaterThan(0);
    }
  });
});
