import { Link, useParams } from 'react-router-dom';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { ArrowLeft } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext.js';
import { resolveAssetUrl } from '../lib/assets.js';

export function VehicleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { vehicles, brands, modelAssets } = useCatalog();

  const vehicle = vehicles.find((v) => v.slug === slug);

  if (!vehicle) {
    return (
      <section className="page-container" aria-labelledby="missing-vehicle-heading">
        <div className="surface-panel">
          <p className="eyebrow">404 · Not Found</p>
          <h1 id="missing-vehicle-heading" className="section-heading">
            Vehicle &ldquo;{slug}&rdquo; was not found.
          </h1>
          <p className="lead-copy">
            Return to the showroom or search all {vehicles.length} verified EV models.
          </p>
          <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
            <Link to="/showroom" className="btn-primary">
              Back to showroom
            </Link>
            <Link to="/catalog" className="btn-secondary">
              Browse Catalog
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const brand = brands.find((b) => b.slug === vehicle.brandSlug);
  const asset = modelAssets.find((a) => a.vehicleSlug === vehicle.slug);

  return (
    <section className="page-container" aria-labelledby="vehicle-detail-heading">
      <div style={{ marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Link to="/showroom" className="btn-secondary">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to showroom
        </Link>
        <Link to="/catalog" className="btn-secondary">
          Full Catalog
        </Link>
      </div>

      <div className="surface-panel">
        <div className="hero-stage" style={{ minHeight: 'auto', padding: 0 }}>
          <div>
            <div className="badge-row" style={{ marginBottom: 12 }}>
              <span className="badge badge-verified">{vehicle.brandName}</span>
              <span className="badge">{vehicle.bodyStyle}</span>
              <span className="badge badge-verified">{vehicle.provenance}</span>
              {vehicle.display.isIllustrative && (
                <span className="badge badge-illustrative">Includes illustrative display copy</span>
              )}
            </div>

            <h1 id="vehicle-detail-heading" className="display-heading">
              {vehicle.name}
            </h1>

            {vehicle.legacyDetails.note && (
              <p className="lead-copy">{vehicle.legacyDetails.note}</p>
            )}

            <dl
              className="vehicle-card-metrics"
              style={{ marginTop: 22, gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}
            >
              <div>
                <dt>Rarity / Positioning</dt>
                <dd>{vehicle.display.rarity || vehicle.bodyStyle}</dd>
              </div>
              <div>
                <dt>Mileage (Example)</dt>
                <dd>{vehicle.display.mileageExample || 'Illustrative'}</dd>
              </div>
              <div>
                <dt>Price (Example)</dt>
                <dd>{vehicle.display.priceExample || vehicle.legacyDetails.startingPrice || 'See variants'}</dd>
              </div>
            </dl>

            <p className="specs-disclaimer" data-testid="specs-disclaimer">
              {MANDATORY_DISCLAIMERS.specifications}
            </p>
          </div>

          <figure className="hero-visual-frame" style={{ margin: 0 }}>
            <img
              src={resolveAssetUrl(vehicle.legacyDetails.image)}
              alt={vehicle.legacyDetails.imageAlt}
            />
          </figure>
        </div>

        <div style={{ marginTop: 32 }}>
          <h2 className="section-heading" style={{ fontSize: '1.6rem' }}>
            Legacy Verified Summary
          </h2>
          <dl
            className="vehicle-card-metrics"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginTop: 12 }}
          >
            <div>
              <dt>Battery</dt>
              <dd>{vehicle.legacyDetails.batterySummary || 'Not specified'}</dd>
            </div>
            <div>
              <dt>Claimed Range</dt>
              <dd>{vehicle.legacyDetails.rangeSummary || 'Not specified'}</dd>
            </div>
            <div>
              <dt>Price Band</dt>
              <dd>{vehicle.legacyDetails.priceBand || 'Not specified'}</dd>
            </div>
            {brand?.checkedDate && (
              <div>
                <dt>Legacy Audit Date</dt>
                <dd>{brand.checkedDate}</dd>
              </div>
            )}
          </dl>
        </div>

        {vehicle.legacyDetails.variants.length > 0 && (
          <div style={{ marginTop: 32 }}>
            <h2 className="section-heading" style={{ fontSize: '1.6rem' }}>
              Verified Variants
            </h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Variant</th>
                  <th>Battery</th>
                  <th>Range</th>
                  <th>Price</th>
                </tr>
              </thead>
              <tbody>
                {vehicle.legacyDetails.variants.map((variant) => (
                  <tr key={variant.name}>
                    <td>{variant.name}</td>
                    <td>{variant.battery}</td>
                    <td>{variant.range}</td>
                    <td>{variant.price}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {asset && (
          <div style={{ marginTop: 32, paddingTop: 20, borderTop: '1px solid var(--border-subtle)' }}>
            <p className="eyebrow">3D Model Attribution</p>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              <strong>Creator:</strong> {asset.creator} · <strong>License:</strong> {asset.license} ·{' '}
              <strong>Source:</strong> {asset.source}
            </p>
            <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
              {asset.attributionText}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
