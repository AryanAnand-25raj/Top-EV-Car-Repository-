import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { resolveAssetUrl } from '../../lib/assets.js';

export interface NormalizedModelResult {
  group: THREE.Group;
  scaleFactor: number;
  size: [number, number, number];
}

export interface LoadedGlbEntry {
  url: string;
  gltf: GLTF;
  normalizedSize: [number, number, number];
  scaleFactor: number;
}

const DEFAULT_TARGET_LENGTH = 4.65;

/**
 * Normalizes any loaded Object3D so its longest horizontal footprint equals
 * `targetLength` meters, X/Z are centered on the origin, and the lowest vertex
 * rests cleanly on `y = 0`.
 */
export function normalizeModel(
  source: THREE.Object3D,
  targetLength = DEFAULT_TARGET_LENGTH
): NormalizedModelResult {
  const wrapper = new THREE.Group();
  wrapper.name = 'NormalizedVehicleRoot';

  const inner = new THREE.Group();
  inner.add(source);
  wrapper.add(inner);

  source.updateMatrixWorld(true);
  const initialBox = new THREE.Box3().setFromObject(source);

  if (initialBox.isEmpty()) {
    return {
      group: wrapper,
      scaleFactor: 1,
      size: [0, 0, 0],
    };
  }

  const initialSize = new THREE.Vector3();
  initialBox.getSize(initialSize);
  const maxHorizontal = Math.max(initialSize.x, initialSize.z, 0.001);
  const scaleFactor = targetLength / maxHorizontal;

  inner.scale.setScalar(scaleFactor);
  inner.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(inner);
  const scaledCenter = new THREE.Vector3();
  const scaledSize = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);
  scaledBox.getSize(scaledSize);

  inner.position.set(-scaledCenter.x, -scaledBox.min.y, -scaledCenter.z);
  wrapper.updateMatrixWorld(true);

  return {
    group: wrapper,
    scaleFactor,
    size: [scaledSize.x, scaledSize.y, scaledSize.z],
  };
}

/**
 * Disposes GPU geometries, materials, and textures attached to an Object3D tree.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (mesh.geometry && typeof mesh.geometry.dispose === 'function') {
      mesh.geometry.dispose();
    }
    const materials = Array.isArray(mesh.material)
      ? mesh.material
      : mesh.material
        ? [mesh.material]
        : [];
    for (const mat of materials) {
      const matRecord = mat as unknown as Record<string, unknown>;
      for (const value of Object.values(matRecord)) {
        if (value instanceof THREE.Texture) {
          value.dispose();
        }
      }
      if (typeof mat.dispose === 'function') {
        mat.dispose();
      }
    }
  });
}

type LoaderFn = (url: string) => Promise<GLTF>;

const defaultGlbLoader: LoaderFn = (url) =>
  new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    loader.load(url, resolve, undefined, reject);
  });

export class VehicleGlbAssetCache {
  private readonly inflight = new Map<string, Promise<LoadedGlbEntry>>();
  private readonly resolved = new Map<string, LoadedGlbEntry>();
  private readonly loaderFn: LoaderFn;

  constructor(loaderFn: LoaderFn = defaultGlbLoader) {
    this.loaderFn = loaderFn;
  }

  /**
   * Loads and caches a GLB exactly once per URL, deduplicating concurrent calls.
   */
  load(rawPath: string, targetLength = DEFAULT_TARGET_LENGTH): Promise<LoadedGlbEntry> {
    const url = resolveAssetUrl(rawPath);
    const existing = this.inflight.get(url);
    if (existing) {
      return existing;
    }

    const promise = this.loaderFn(url)
      .then((gltf) => {
        const normalized = normalizeModel(gltf.scene, targetLength);
        const entry: LoadedGlbEntry = {
          url,
          gltf: {
            ...gltf,
            scene: normalized.group,
          },
          normalizedSize: normalized.size,
          scaleFactor: normalized.scaleFactor,
        };
        this.resolved.set(url, entry);
        return entry;
      })
      .catch((err) => {
        this.inflight.delete(url);
        throw err;
      });

    this.inflight.set(url, promise);
    return promise;
  }

  preload(rawPath: string): void {
    void this.load(rawPath).catch(() => {
      // Preload failures stay silent; active render handles fallback.
    });
  }

  getCachedEntry(rawPath: string): LoadedGlbEntry | undefined {
    return this.resolved.get(resolveAssetUrl(rawPath));
  }

  getCacheSize(): number {
    return this.inflight.size;
  }

  clear(): void {
    for (const entry of this.resolved.values()) {
      disposeObject3D(entry.gltf.scene);
    }
    this.resolved.clear();
    this.inflight.clear();
  }
}

export const vehicleGlbCache = new VehicleGlbAssetCache();
