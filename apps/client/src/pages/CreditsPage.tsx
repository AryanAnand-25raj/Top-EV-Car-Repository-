import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { useCatalog } from '../context/CatalogContext.js';

export function CreditsPage() {
  const { modelAssets, brands, vehicles, discrepancies } = useCatalog();

  return (
    <section className="page-container" aria-labelledby="credits-heading">
      <p className="eyebrow">Provenance & Attribution Ledger</p>
      <h1 id="credits-heading" className="display-heading">
        Credits & Licenses
      </h1>
      <p className="lead-copy">
        {MANDATORY_DISCLAIMERS.header} Every 3D asset, legacy vehicle record ({brands.length} brands
        / {vehicles.length} models), and catalog discrepancy is tracked transparently below.
      </p>

      <div className="surface-panel" style={{ marginTop: 24 }}>
        <h2 className="section-heading" style={{ fontSize: '1.6rem' }}>
          Audited Catalog Discrepancies ({discrepancies.length})
        </h2>
        {discrepancies.map((item) => (
          <div key={item.id} className="discrepancy-banner">
            <strong>{item.brandSlug}</strong> [{item.severity}]: {item.summary} — {item.resolution}
          </div>
        ))}
      </div>

      <div className="surface-panel" style={{ marginTop: 24, overflowX: 'auto' }}>
        <h2 className="section-heading" style={{ fontSize: '1.6rem' }}>
          3D Model Asset Registry ({modelAssets.length})
        </h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Vehicle Slug</th>
              <th>Source</th>
              <th>Creator</th>
              <th>License</th>
              <th>Attribution</th>
            </tr>
          </thead>
          <tbody>
            {modelAssets.map((asset) => (
              <tr key={asset.vehicleSlug}>
                <td>{asset.vehicleSlug}</td>
                <td>{asset.source}</td>
                <td>{asset.creator}</td>
                <td>{asset.license}</td>
                <td>{asset.attributionText}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
