import { Link } from 'react-router-dom';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { useCatalog } from '../../context/CatalogContext.js';
import { resolveAssetUrl } from '../../lib/assets.js';

export interface NonWebGLFallbackProps {
  reason?: string;
}

export function NonWebGLFallback({ reason }: NonWebGLFallbackProps) {
  const { activeEntry, featured, setActiveGearSlot, vehicles } = useCatalog();

  if (!activeEntry) {
    return null;
  }

  const { vehicle, brand } = activeEntry;

  return (
    <section className="hero-stage" aria-label="Editorial EV showcase fallback">
      <div>
        <div className="badge-row" style={{ marginBottom: 14 }}>
          <span className="badge badge-verified">{brand.name}</span>
          <span className="badge">{vehicle.bodyStyle}</span>
          <span className="badge">
            {reason ?? '2D Editorial Stage — WebGL unavailable or disabled'}
          </span>
        </div>

        <p className="eyebrow">Featured EV · Slot {activeEntry.gearSlot} of 6</p>
        <h1 className="display-heading">{vehicle.name}</h1>
        <p className="lead-copy">
          {vehicle.legacyDetails.note ||
            brand.shortDescription ||
            `${brand.evBrand} electric vehicle catalog entry verified from legacy data.`}
        </p>

        <dl
          className="vehicle-card-metrics"
          style={{ maxWidth: 460, marginTop: 22, gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}
        >
          <div>
            <dt>Range</dt>
            <dd>{vehicle.legacyDetails.rangeSummary || 'See catalog'}</dd>
          </div>
          <div>
            <dt>Battery</dt>
            <dd>{vehicle.legacyDetails.batterySummary || 'See catalog'}</dd>
          </div>
          <div>
            <dt>Price</dt>
            <dd>{vehicle.legacyDetails.startingPrice || 'Example'}</dd>
          </div>
        </dl>

        <p className="specs-disclaimer">{MANDATORY_DISCLAIMERS.specifications}</p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
          <Link to={`/vehicle/${vehicle.slug}`} className="btn-primary">
            Inspect Specifications
          </Link>
          <Link to="/showroom" className="btn-secondary">
            Open Showroom
          </Link>
          <Link to="/catalog" className="btn-secondary">
            Browse All {vehicles.length} EVs
          </Link>
        </div>

        <div
          style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 24 }}
          role="group"
          aria-label="Quick select featured EVs"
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
      </div>

      <figure className="hero-visual-frame" style={{ margin: 0 }}>
        <img
          src={resolveAssetUrl(vehicle.legacyDetails.image)}
          alt={vehicle.legacyDetails.imageAlt}
        />
      </figure>
    </section>
  );
}
