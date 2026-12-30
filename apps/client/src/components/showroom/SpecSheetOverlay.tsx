import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, X } from 'lucide-react';
import {
  MANDATORY_DISCLAIMERS,
  type BrandDTO,
  type ModelAssetDTO,
  type VehicleDTO,
} from '@top-ev/shared';
import { resolveAssetUrl } from '../../lib/assets.js';

export interface SpecSheetOverlayProps {
  vehicle: VehicleDTO;
  brand: BrandDTO | undefined;
  modelAsset: ModelAssetDTO | undefined;
  onClose: () => void;
}

/**
 * In-place accessible specification sheet overlay mounted above the showroom
 * without full page reload. Supports Escape dismissal, focus management,
 * mandatory specs disclaimer, and visible 3D model attribution credits.
 */
export function SpecSheetOverlay({
  vehicle,
  brand,
  modelAsset,
  onClose,
}: SpecSheetOverlayProps) {
  const backButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    backButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const rarityValue =
    vehicle.display.rarity || `${vehicle.brandName} ${vehicle.bodyStyle} (illustrative)`;
  const mileageValue = vehicle.display.mileageExample || '1,500 km (example odometer)';
  const priceValue =
    vehicle.display.priceExample || vehicle.legacyDetails.startingPrice || 'See variants';

  return (
    <div
      className="spec-sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spec-sheet-title"
      data-testid="spec-sheet-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="spec-sheet-drawer">
        <div className="spec-sheet-topbar">
          <button
            ref={backButtonRef}
            type="button"
            className="btn-secondary"
            onClick={onClose}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to showroom
          </button>

          <button
            type="button"
            className="hud-pill-btn"
            onClick={onClose}
            aria-label="Close specification sheet"
          >
            <X size={16} aria-hidden="true" />
            <span>Esc</span>
          </button>
        </div>

        <div className="spec-sheet-hero">
          <div>
            <div className="badge-row" style={{ marginBottom: 10 }}>
              <span className="badge badge-verified">{vehicle.brandName}</span>
              <span className="badge">{vehicle.bodyStyle}</span>
              <span className="badge badge-verified">{vehicle.provenance}</span>
            </div>
            <h2 id="spec-sheet-title" className="section-heading" style={{ fontSize: '2.4rem' }}>
              {vehicle.name}
            </h2>
            {vehicle.legacyDetails.note && (
              <p className="lead-copy" style={{ fontSize: '0.94rem', marginTop: 8 }}>
                {vehicle.legacyDetails.note}
              </p>
            )}
          </div>

          <figure className="hero-visual-frame" style={{ margin: 0 }}>
            <img
              src={resolveAssetUrl(vehicle.legacyDetails.image)}
              alt={vehicle.legacyDetails.imageAlt}
            />
          </figure>
        </div>

        {/* Strict Rarity -> Mileage -> Price display hierarchy */}
        <dl className="hierarchy-stats-strip" style={{ marginTop: 20 }}>
          <div className="hierarchy-stat-item" data-stat-key="rarity">
            <dt>
              Rarity <span className="illustrative-tag">Illustrative</span>
            </dt>
            <dd>{rarityValue}</dd>
          </div>
          <div className="hierarchy-stat-item" data-stat-key="mileage">
            <dt>
              Mileage <span className="illustrative-tag">Illustrative</span>
            </dt>
            <dd>{mileageValue}</dd>
          </div>
          <div className="hierarchy-stat-item" data-stat-key="price">
            <dt>
              Price <span className="illustrative-tag">Illustrative</span>
            </dt>
            <dd>{priceValue}</dd>
          </div>
        </dl>

        <p className="specs-disclaimer" data-testid="spec-sheet-disclaimer">
          {MANDATORY_DISCLAIMERS.specifications}
        </p>

        <div style={{ marginTop: 22 }}>
          <h3 className="eyebrow">Legacy Audited Specifications</h3>
          <dl
            className="vehicle-card-metrics"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}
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
                <dt>Checked Date</dt>
                <dd>{brand.checkedDate}</dd>
              </div>
            )}
          </dl>
        </div>

        {vehicle.legacyDetails.variants.length > 0 && (
          <div style={{ marginTop: 22, overflowX: 'auto' }}>
            <h3 className="eyebrow">Verified Variants</h3>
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

        {modelAsset && (
          <div
            className="spec-sheet-credits"
            data-testid="spec-sheet-model-credits"
          >
            <h3 className="eyebrow">3D Model Credit & License</h3>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              <strong>Creator:</strong> {modelAsset.creator} · <strong>License:</strong>{' '}
              {modelAsset.license} · <strong>Source:</strong> {modelAsset.source}
            </p>
            <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {modelAsset.attributionText}
            </p>
          </div>
        )}

        <div style={{ marginTop: 22, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <Link to={`/vehicle/${vehicle.slug}`} className="btn-secondary">
            Standalone Spec Page
            <ExternalLink size={14} aria-hidden="true" />
          </Link>
          <Link to="/credits" className="btn-secondary">
            Full Credits Ledger
          </Link>
        </div>
      </div>
    </div>
  );
}
