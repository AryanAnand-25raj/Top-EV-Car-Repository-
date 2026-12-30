import { Link } from 'react-router-dom';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { useCatalog } from '../context/CatalogContext.js';
import { resolveAssetUrl } from '../lib/assets.js';

export function ShowroomPage() {
  const { featured, vehicles } = useCatalog();

  return (
    <section className="page-container" aria-labelledby="showroom-heading">
      <p className="eyebrow">Digital Showroom</p>
      <h1 id="showroom-heading" className="display-heading">
        Featured Lineup
      </h1>
      <p className="lead-copy">
        Inspect the 6 featured electric models arranged on the showroom floor, or browse all{' '}
        {vehicles.length} verified EVs from the Indian market catalog.
      </p>
      <p className="specs-disclaimer">{MANDATORY_DISCLAIMERS.specifications}</p>

      <div className="catalog-grid">
        {featured.map(({ gearSlot, vehicle, brand }) => (
          <article key={vehicle.slug} className="vehicle-card">
            <div className="vehicle-card-media">
              <img
                src={resolveAssetUrl(vehicle.legacyDetails.image)}
                alt={vehicle.legacyDetails.imageAlt}
                loading="lazy"
              />
            </div>
            <div className="vehicle-card-body">
              <div className="badge-row">
                <span className="badge">Slot {gearSlot}</span>
                <span className="badge badge-verified">{brand.name}</span>
              </div>
              <h2 className="vehicle-card-title">{vehicle.name}</h2>
              <dl className="vehicle-card-metrics">
                <div>
                  <dt>Price</dt>
                  <dd>{vehicle.legacyDetails.startingPrice || 'Example'}</dd>
                </div>
                <div>
                  <dt>Range</dt>
                  <dd>{vehicle.legacyDetails.rangeSummary || 'See details'}</dd>
                </div>
              </dl>
              <div style={{ marginTop: 'auto', paddingTop: 8 }}>
                <Link to={`/vehicle/${vehicle.slug}`} className="btn-secondary">
                  Open Spec Sheet
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
