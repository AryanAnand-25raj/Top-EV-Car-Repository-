import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import * as THREE from 'three';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { normalizeModel, VehicleGlbAssetCache } from '../experience/assets/glb-loader.js';
import { CanvasRoot } from '../experience/CanvasRoot.js';
import { CatalogProvider } from '../context/CatalogContext.js';

afterEach(() => {
  cleanup();
});

describe('Task 8 — R3F/Three foundation: model normalization, deduplicated caching & WebGL fallback', () => {
  it('normalizes arbitrary 3D vehicle meshes to target length, centered X/Z, grounded on y=0', () => {
    const rawGroup = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(4, 2, 10),
      new THREE.MeshStandardMaterial()
    );
    body.position.set(12, 5, -8);
    rawGroup.add(body);

    const result = normalizeModel(rawGroup, 4.65);
    const box = new THREE.Box3().setFromObject(result.group);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    expect(Math.max(size.x, size.z)).toBeCloseTo(4.65, 3);
    expect(center.x).toBeCloseTo(0, 3);
    expect(center.z).toBeCloseTo(0, 3);
    expect(box.min.y).toBeCloseTo(0, 3);
  });

  it('deduplicates concurrent and repeated GLB asset loads and disposes cleanly on clear', async () => {
    const disposeGeo = vi.fn();
    const disposeMat = vi.fn();
    const fakeLoader = vi.fn(async (): Promise<GLTF> => {
      const scene = new THREE.Group();
      const geo = new THREE.BoxGeometry(2, 1, 4);
      geo.dispose = disposeGeo;
      const mat = new THREE.MeshStandardMaterial();
      mat.dispose = disposeMat;
      scene.add(new THREE.Mesh(geo, mat));
      return {
        scene,
        scenes: [scene],
        animations: [],
        cameras: [],
        asset: {},
        parser: {} as GLTF['parser'],
        userData: {},
      };
    });

    const cache = new VehicleGlbAssetCache(fakeLoader);
    const [a, b, c] = await Promise.all([
      cache.load('/models/sample.glb'),
      cache.load('/models/sample.glb'),
      cache.load('/models/sample.glb'),
    ]);

    expect(fakeLoader).toHaveBeenCalledTimes(1);
    expect(a).toBe(b);
    expect(b).toBe(c);
    expect(cache.getCacheSize()).toBe(1);

    const d = await cache.load('/models/sample.glb');
    expect(fakeLoader).toHaveBeenCalledTimes(1);
    expect(d).toBe(a);

    cache.clear();
    expect(cache.getCacheSize()).toBe(0);
    expect(disposeGeo).toHaveBeenCalledTimes(1);
    expect(disposeMat).toHaveBeenCalledTimes(1);
  });

  it('gracefully renders the NonWebGLFallback when WebGL context is unavailable', () => {
    render(
      <CatalogProvider>
        <MemoryRouter>
          <CanvasRoot>
            <mesh />
          </CanvasRoot>
        </MemoryRouter>
      </CatalogProvider>
    );

    expect(screen.getByText(/WebGL is unavailable in this browser/i)).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Rolls-Royce Spectre/i })).toBeTruthy();
  });
});
