import { Suspense, useEffect, useMemo, useState } from 'react';
import type { BrandDTO, ModelAssetDTO, VehicleDTO } from '@top-ev/shared';
import type * as THREE from 'three';
import { vehicleGlbCache } from '../assets/glb-loader.js';
import { ProceduralEV } from './ProceduralEV.js';

export interface VehicleModelSlotProps {
  vehicle: VehicleDTO;
  brand: BrandDTO;
  modelAsset: ModelAssetDTO | null;
  accentColor?: string;
  wheelSpeed?: number;
  animateMotion?: boolean;
}

function LoadedGlbMesh({ glbPath }: { glbPath: string }) {
  const [scene, setScene] = useState<THREE.Group | null>(
    () => vehicleGlbCache.getCachedEntry(glbPath)?.gltf.scene ?? null
  );
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);
    vehicleGlbCache
      .load(glbPath)
      .then((entry) => {
        if (active) setScene(entry.gltf.scene.clone(true));
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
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

  const paintColor = brand.theme.primary || '#1e293b';
  const resolvedAccent = accentColor || brand.theme.accent || '#38bdf8';

  const fallbackMesh = (
    <ProceduralEV
      bodyStyle={vehicle.bodyStyle}
      paintColor={paintColor}
      accentColor={resolvedAccent}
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
