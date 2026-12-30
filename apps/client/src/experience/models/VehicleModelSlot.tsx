import { Suspense, useEffect, useMemo, useState } from 'react';
import type { BrandDTO, ModelAssetDTO, VehicleDTO } from '@top-ev/shared';
import type * as THREE from 'three';
import { disposeObject3D, vehicleGlbCache } from '../assets/glb-loader.js';
import { FLAGSHIP_BY_VEHICLE_SLUG } from '../../data/brand-flagships.js';
import { ProceduralEV } from './ProceduralEV.js';

export interface VehicleModelSlotProps {
  vehicle: VehicleDTO;
  brand: BrandDTO;
  modelAsset: ModelAssetDTO | null;
  accentColor?: string;
  wheelSpeed?: number;
  animateMotion?: boolean;
}

/**
 * Lazily schedules preloading of secondary verified GLB assets only during
 * browser idle periods so initial First Contentful Paint is never blocked.
 */
export function scheduleSecondaryGlbPreload(assets: Array<ModelAssetDTO | null>): () => void {
  const urls = assets
    .filter((a): a is ModelAssetDTO => Boolean(a && a.source !== 'procedural-fallback'))
    .map((a) => a.optimizedGlb || a.localGlb)
    .filter((u): u is string => Boolean(u));

  if (urls.length === 0 || typeof window === 'undefined') {
    return () => {};
  }

  let cancelled = false;
  const runPreload = () => {
    if (cancelled) return;
    for (const url of urls) {
      vehicleGlbCache.preload(url);
    }
  };

  const timer = window.setTimeout(runPreload, 1200);
  return () => {
    cancelled = true;
    window.clearTimeout(timer);
  };
}

function LoadedGlbMesh({ glbPath }: { glbPath: string }) {
  const [scene, setScene] = useState<THREE.Group | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let mountedClone: THREE.Group | null = null;
    setFailed(false);

    vehicleGlbCache
      .load(glbPath)
      .then((entry) => {
        if (!active) return;
        mountedClone = entry.gltf.scene.clone(true);
        setScene(mountedClone);
      })
      .catch(() => {
        if (active) setFailed(true);
      });

    return () => {
      active = false;
      if (mountedClone) {
        disposeObject3D(mountedClone);
        mountedClone = null;
      }
    };
  }, [glbPath]);

  if (failed || !scene) return null;
  return <primitive object={scene} />;
}

/**
 * Renders an optimized licensed GLB via cached loader when available,
 * or falls back transparently to our original parameterized ProceduralEV.
 */
export function VehicleModelSlot({
  vehicle,
  brand,
  modelAsset,
  accentColor,
  wheelSpeed = 0,
  animateMotion = true,
}: VehicleModelSlotProps) {
  const glbPath = useMemo(() => {
    if (!modelAsset || modelAsset.source === 'procedural-fallback') return null;
    return modelAsset.optimizedGlb || modelAsset.localGlb || null;
  }, [modelAsset]);

  const flagshipCfg = FLAGSHIP_BY_VEHICLE_SLUG.get(vehicle.slug);
  const paintColor = flagshipCfg?.bodyPaint || brand.theme.primary || '#1e293b';
  const resolvedAccent =
    accentColor || flagshipCfg?.transitionColor || brand.theme.accent || '#38bdf8';

  const fallbackMesh = (
    <ProceduralEV
      bodyStyle={vehicle.bodyStyle}
      paintColor={paintColor}
      accentColor={resolvedAccent}
      archetype={flagshipCfg?.archetype}
      wheelSpeed={wheelSpeed}
      animateMotion={animateMotion}
    />
  );

  if (!glbPath) {
    return fallbackMesh;
  }

  return (
    <Suspense fallback={fallbackMesh}>
      <LoadedGlbMesh glbPath={glbPath} />
    </Suspense>
  );
}
