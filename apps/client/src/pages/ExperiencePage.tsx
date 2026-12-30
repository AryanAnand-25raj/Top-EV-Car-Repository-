import { useMemo } from 'react';
import { OrbitControls } from '@react-three/drei';
import { Link } from 'react-router-dom';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { useCatalog } from '../context/CatalogContext.js';
import { CanvasRoot, detectQualityTier } from '../experience/CanvasRoot.js';
import { EnvironmentRig } from '../experience/EnvironmentRig.js';
import { PostEffects } from '../experience/PostEffects.js';
import { HeroTunnelScene } from '../experience/scenes/HeroTunnelScene.js';
import { VehicleModelSlot } from '../experience/models/VehicleModelSlot.js';

export function ExperiencePage() {
  const { activeEntry, featured, setActiveGearSlot, reducedMotion, vehicles } = useCatalog();
  const qualityTier = useMemo(() => detectQualityTier(), []);

  if (!activeEntry) {
    return null;
  }

  const { vehicle, brand, modelAsset, profile } = activeEntry;

  return (
    <section
      style={{
        position: 'relative',
        minHeight: 'calc(100vh - var(--header-height))',
        overflow: 'hidden',
      }}
      aria-label="Interactive 3D EV tunnel showcase"
    >
      <div style={{ position: 'absolute', inset: 0 }}>
        <CanvasRoot qualityTier={qualityTier} cameraPosition={[3.9, 1.45, 5.9]} cameraFov={38}>
          <color attach="background" args={['#04070e']} />
          <fog attach="fog" args={['#04070e', 14, 58]} />
          <EnvironmentRig accentColor={profile.transitionColor} />
          <HeroTunnelScene
            accentColor={profile.transitionColor}
            qualityTier={qualityTier}
            animateMotion={!reducedMotion}
          />
          <VehicleModelSlot
            vehicle={vehicle}
            brand={brand}
            modelAsset={modelAsset}
            accentColor={profile.transitionColor}
            wheelSpeed={reducedMotion ? 0 : 1.15}
            animateMotion={!reducedMotion}
          />
          <PostEffects qualityTier={qualityTier} reducedMotion={reducedMotion} />
          <OrbitControls
            enablePan={false}
            minDistance={3.4}
            maxDistance={9.5}
            maxPolarAngle={Math.PI / 2.12}
            target={[0, 0.72, 0]}
            autoRotate={!reducedMotion}
            autoRotateSpeed={0.35}
          />
        </CanvasRoot>
      </div>

      <div
        style={{
          position: 'relative',
          zIndex: 20,
          pointerEvents: 'none',
          minHeight: 'calc(100vh - var(--header-height))',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 'clamp(20px, 3vw, 40px)',
        }}
      >
        <div style={{ maxWidth: 520, pointerEvents: 'auto' }}>
          <p className="eyebrow">
            {brand.name} · Gear {activeEntry.gearSlot} of 6 · {qualityTier} tier
          </p>
          <h1 className="display-heading">{vehicle.name}</h1>
          <p className="lead-copy" style={{ fontSize: '0.96rem' }}>
            {vehicle.legacyDetails.rangeSummary
              ? `${vehicle.bodyStyle} · ${vehicle.legacyDetails.rangeSummary}`
              : vehicle.bodyStyle}
          </p>
          <p className="specs-disclaimer">{MANDATORY_DISCLAIMERS.specifications}</p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 16,
            pointerEvents: 'auto',
          }}
        >
          <div
            style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
            role="group"
            aria-label="Select featured EV"
          >
            {featured.map((item) => (
              <button
                key={item.gearSlot}
                type="button"
                className="hud-pill-btn"
                aria-pressed={item.gearSlot === activeEntry.gearSlot}
                onClick={() => setActiveGearSlot(item.gearSlot)}
              >
                <span>{item.gearSlot}</span>
                <span>{item.vehicle.name}</span>
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to={`/vehicle/${vehicle.slug}`} className="btn-primary">
              Spec Sheet
            </Link>
            <Link to="/catalog" className="btn-secondary">
              All {vehicles.length} EVs
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
