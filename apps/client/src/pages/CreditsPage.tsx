import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { useCatalog } from '../context/CatalogContext.js';
import glbAttributionManifest from '../data/model-assets-attribution.json';

interface GlbPipelineAsset {
  id: string;
  source: string;
  creator: string;
  license: string;
  attributionText: string;
  outputFile: string;
  inputBytes: number;
  outputBytes: number;
  compressionRatio: number;
}

export function CreditsPage() {
  const { modelAssets, brands, vehicles, discrepancies } = useCatalog();
  const glbAssets = (glbAttributionManifest.assets ?? []) as GlbPipelineAsset[];

  return (
    <section className="page-container" aria-labelledby="credits-heading">
      <p className="eyebrow">Provenance & Attribution Ledger</p>
      <h1 id="credits-heading" className="display-heading">
        Credits & Licenses
      </h1>
      <p className="lead-copy">
        {MANDATORY_DISCLAIMERS.header} Every optimized GLB file, procedural 3D fallback, legacy
        vehicle record ({brands.length} brands / {vehicles.length} models), and catalog discrepancy
        is tracked transparently below.
      </p>

      <p className="lead-copy">The flagship cars are original 3D interpretations based on catalog photos. Proportions, lighting, battery cutaways and edition sizes are illustrative. The sample GLB below is a pipeline test asset.</p>
      <div className="surface-panel" style={{ marginTop: 24, overflowX: 'auto' }}>
        <h2 className="section-heading" style={{ fontSize: '1.6rem' }}>
          Optimized GLB Asset Pipeline ({glbAssets.length})
        </h2>
        <p className="lead-copy" style={{ fontSize: '0.88rem', marginTop: 6 }}>
          Pipeline: {glbAttributionManifest.pipeline.tool} ·{' '}
          {glbAttributionManifest.pipeline.geometryStrategy}
        </p>
        <table className="data-table" data-testid="glb-credits-table">
          <thead>
            <tr>
              <th>Asset ID</th>
              <th>Creator</th>
              <th>Source</th>
              <th>License</th>
              <th>Optimized Size</th>
              <th>Attribution</th>
            </tr>
          </thead>
          <tbody>
            {glbAssets.map((asset) => (
              <tr key={asset.id}>
                <td>{asset.id}</td>
                <td>{asset.creator}</td>
                <td>{asset.source}</td>
                <td>{asset.license}</td>
                <td>
                  {asset.outputBytes.toLocaleString()} B ({asset.compressionRatio}% saved)
                </td>
                <td>{asset.attributionText}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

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
