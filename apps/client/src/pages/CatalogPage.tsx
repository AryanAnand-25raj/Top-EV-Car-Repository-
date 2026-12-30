import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { useCatalog } from '../context/CatalogContext.js';
import { resolveAssetUrl } from '../lib/assets.js';

export function CatalogPage() {
  const { brands, vehicles, discrepancies } = useCatalog();
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [search, setSearch] = useState<string>('');

  const filteredVehicles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (selectedBrand !== 'all' && v.brandSlug !== selectedBrand) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.brandName.toLowerCase().includes(q) ||
        v.bodyStyle.toLowerCase().includes(q) ||
        v.aliases.some((alias) => alias.toLowerCase().includes(q))
      );
    });
  }, [vehicles, selectedBrand, search]);

  const activeDiscrepancies = useMemo(() => {
    if (selectedBrand === 'all') return discrepancies;
    return discrepancies.filter((d) => d.brandSlug === selectedBrand);
  }, [discrepancies, selectedBrand]);

  return (
    <section className="page-container" aria-labelledby="catalog-heading">
      <p className="eyebrow">Complete Verified Registry</p>
      <h1 id="catalog-heading" className="display-heading">
        {brands.length} Brands · {vehicles.length} EVs
      </h1>
      <p className="lead-copy">
        Every electric brand and model preserved verbatim from the legacy catalog audit, including
        source aliases, range bands, and verification status.
      </p>
      <p className="specs-disclaimer">{MANDATORY_DISCLAIMERS.specifications}</p>

      <div className="filter-bar" role="search" aria-label="Filter EV catalog">
        <label className="sr-only" htmlFor="catalog-search-input">
          Search EV models or brands
        </label>
        <input
          id="catalog-search-input"
          type="search"
          className="filter-input"
          placeholder="Search model, brand, or alias (e.g. Ebella, Curvv)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <label className="sr-only" htmlFor="catalog-brand-select">
          Filter by brand
        </label>
        <select
          id="catalog-brand-select"
          className="filter-select"
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
        >
          <option value="all">All Brands ({brands.length})</option>
          {brands.map((brand) => (
            <option key={brand.slug} value={brand.slug}>
              {brand.name} ({brand.modelCount})
            </option>
          ))}
        </select>

        <span className="badge" aria-live="polite">
          Showing {filteredVehicles.length} of {vehicles.length} models
        </span>
      </div>

      {activeDiscrepancies.map((item) => (
        <aside key={item.id} className="discrepancy-banner" role="note">
          <strong>Catalog Audit Note ({item.brandSlug}):</strong> {item.summary} — {item.resolution}
        </aside>
      ))}

      <div className="catalog-grid">
        {filteredVehicles.map((vehicle) => (
          <article key={vehicle.slug} className="vehicle-card">
            <div className="vehicle-card-media">
              <img
                src={resolveAssetUrl(vehicle.legacyDetails.image)}
                alt={vehicle.legacyDetails.imageAlt}
                loading="lazy"
              />
            </div>
            <div className="vehicle-card-body">
              <p className="vehicle-card-brand">{vehicle.brandName}</p>
              <h2 className="vehicle-card-title">{vehicle.name}</h2>
              <div className="badge-row">
                <span className="badge">{vehicle.bodyStyle}</span>
                <span className="badge badge-verified">{vehicle.provenance}</span>
              </div>
              <dl className="vehicle-card-metrics">
                <div>
                  <dt>Price</dt>
                  <dd>{vehicle.legacyDetails.startingPrice || 'Example'}</dd>
                </div>
                <div>
                  <dt>Range</dt>
                  <dd>{vehicle.legacyDetails.rangeSummary || 'See specs'}</dd>
                </div>
              </dl>
              <div style={{ marginTop: 'auto', paddingTop: 8 }}>
                <Link to={`/vehicle/${vehicle.slug}`} className="btn-secondary">
                  View Specifications
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
