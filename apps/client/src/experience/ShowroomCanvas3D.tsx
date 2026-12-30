import type { FeaturedExperienceEntry } from '../lib/api.js';
import { CanvasRoot, type QualityTier } from './CanvasRoot.js';
import { EnvironmentRig } from './EnvironmentRig.js';
import { ShowroomScene } from './scenes/ShowroomScene.js';

export interface ShowroomCanvas3DProps {
  qualityTier: QualityTier;
  entries: FeaturedExperienceEntry[];
  selectedSlug: string | null;
  onSelectVehicle: (slug: string) => void;
  reducedMotion: boolean;
}

export function ShowroomCanvas3D({
  qualityTier,
  entries,
  selectedSlug,
  onSelectVehicle,
  reducedMotion,
}: ShowroomCanvas3DProps) {
  return (
    <CanvasRoot
      qualityTier={qualityTier}
      cameraPosition={[0, 4.4, 9.6]}
      cameraFov={42}
      fallback={
        <div className="showroom-2d-fallback-banner">
          <p className="eyebrow">2D Editorial Showroom Floor</p>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Select any EV turntable below to open its live specification sheet in place.
          </p>
        </div>
      }
    >
      <EnvironmentRig accentColor="#38bdf8" intensity={0.95} />
      <ShowroomScene
        entries={entries}
        selectedSlug={selectedSlug}
        onSelectVehicle={onSelectVehicle}
        reducedMotion={reducedMotion}
      />
    </CanvasRoot>
  );
}
