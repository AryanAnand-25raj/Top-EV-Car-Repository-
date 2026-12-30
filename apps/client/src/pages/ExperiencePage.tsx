import { OrbitControls } from '@react-three/drei';
import { Link } from 'react-router-dom';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { useCatalog } from '../context/CatalogContext.js';
import { CanvasRoot } from '../experience/CanvasRoot.js';
import { EnvironmentRig } from '../experience/EnvironmentRig.js';
import { VehicleModelSlot } from '../experience/models/VehicleModelSlot.js';

export function ExperiencePage() {
  const { activeEntry, featured, setActiveGearSlot, reducedMotion, vehicles } = useCatalog();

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
      aria-label="Interactive 3D EV showcase"
    >
      <div style={{ position: 'absolute', inset: 0 }}>
        <CanvasRoot cameraPosition={[4.6, 1.75, 5.6]} cameraFov={38}>
          <color attach="background" args={['#05070c']} />
          <fog attach="fog" args={['#05070c', 12, 42]} />
          <EnvironmentRig accentColor={profile.transitionColor} />
          <VehicleModelSlot
            vehicle={vehicle}
            brand={brand}
            modelAsset={modelAsset}
            accentColor={profile.transitionColor}
            wheelSpeed={reducedMotion ? 0 : 0.9}
            animateMotion={!reducedMotion}
          />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
            <circleGeometry args={[18, 64]} />
            <meshStandardMaterial color="#090d16" roughness={0.28} metalness={0.55} />
          </mesh>
          <OrbitControls
            enablePan={false}
            minDistance={3.6}
            maxDistance={10}
            maxPolarAngle={Math.PI / 2.08}
            autoRotate={!reducedMotion}
            autoRotateSpeed={0.45}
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
            {brand.name} · Gear {activeEntry.gearSlot} of 6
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
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }} role="group" aria-label="Select featured EV">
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
