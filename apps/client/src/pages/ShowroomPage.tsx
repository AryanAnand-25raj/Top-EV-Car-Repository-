import { lazy, Suspense, useCallback, useMemo, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { useCatalog } from '../context/CatalogContext.js';
import { detectWebGLSupport, resolveAssetUrl } from '../lib/assets.js';
import { FLAGSHIP_BANKS } from '../data/brand-flagships.js';
import { SpecSheetOverlay } from '../components/showroom/SpecSheetOverlay.js';

const LazyShowroomCanvas3D = lazy(() =>
  import('../experience/ShowroomCanvas3D.js').then((m) => ({
    default: m.ShowroomCanvas3D,
  }))
);

function detectTier(): 'high' | 'mobile' {
  if (typeof window === 'undefined') return 'high';
  return window.innerWidth < 820 ? 'mobile' : 'high';
}

export function ShowroomPage() {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const {
    featured,
    allBrandFlagships,
    activeBank,
    setActiveBank,
    vehicles,
    brands,
    modelAssets,
    reducedMotion,
  } = useCatalog();
  const qualityTier = useMemo(() => detectTier(), []);
  const webglSupported = useMemo(() => detectWebGLSupport(), []);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const selectedVehicle = useMemo(
    () => (slug ? vehicles.find((v) => v.slug === slug) ?? null : null),
    [slug, vehicles]
  );

  const selectedBrand = useMemo(
    () =>
      selectedVehicle
        ? brands.find((b) => b.slug === selectedVehicle.brandSlug)
        : undefined,
    [brands, selectedVehicle]
  );

  const selectedAsset = useMemo(
    () =>
      selectedVehicle
        ? modelAssets.find((a) => a.vehicleSlug === selectedVehicle.slug)
        : undefined,
    [modelAssets, selectedVehicle]
  );

  const openSpecSheet = useCallback(
    (vehicleSlug: string, triggerButton?: HTMLButtonElement | null) => {
      if (triggerButton) {
        lastTriggerRef.current = triggerButton;
      }
      navigate(`/showroom/${vehicleSlug}`);
    },
    [navigate]
  );

  const closeSpecSheet = useCallback(() => {
    navigate('/showroom');
    setTimeout(() => {
      lastTriggerRef.current?.focus();
    }, 0);
  }, [navigate]);

  const fallbackBanner = (
    <div className="showroom-2d-fallback-banner">
      <p className="eyebrow">2D Editorial Showroom Floor · 21 Brand Flagships</p>
      <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
        Select any brand flagship turntable below to open its live specification sheet in place.
      </p>
    </div>
  );

  return (
    <section aria-labelledby="showroom-heading" data-testid="showroom-page">
      {/* Interactive 3D Rotating Turntable Showroom Stage with Bank I-IV Floor Selector */}
      <div className="showroom-stage-wrapper">
        <div
          className="showroom-bank-overlay"
          role="group"
          aria-label="Select 3D showroom turntable gallery wing"
        >
          {FLAGSHIP_BANKS.map((bank) => (
            <button
              key={bank.id}
              type="button"
              className={`chapter-step-pill${activeBank === bank.id ? ' active' : ''}`}
              aria-pressed={activeBank === bank.id}
              onClick={() => setActiveBank(bank.id)}
            >
              {bank.shortLabel}
            </button>
          ))}
        </div>

        {webglSupported ? (
          <Suspense fallback={fallbackBanner}>
            <LazyShowroomCanvas3D
              qualityTier={qualityTier}
              entries={featured}
              selectedSlug={slug ?? null}
              onSelectVehicle={(vSlug) => openSpecSheet(vSlug)}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        ) : (
          fallbackBanner
        )}
      </div>

      {/* Semantic Accessible Showroom Floor Rail — All 21 Brand Flagships */}
      <div className="page-container" style={{ paddingTop: 28 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 16,
          }}
        >
          <div>
            <p className="eyebrow">
              Digital EV Showroom · All {allBrandFlagships.length} Brand Flagships
            </p>
            <h1
              id="showroom-heading"
              className="display-heading"
              style={{ fontSize: 'clamp(2rem, 4.5vw, 3.4rem)' }}
            >
              Featured Floor Lineup
            </h1>
            <p className="specs-disclaimer">{MANDATORY_DISCLAIMERS.specifications}</p>
          </div>
          <Link to="/catalog" className="btn-secondary">
            Explore All {vehicles.length} Verified EVs
          </Link>
        </div>

        <div className="catalog-grid">
          {allBrandFlagships.map(({ vehicle, brand, profile }, idx) => (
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
                  <span
                    className="badge"
                    style={{ borderColor: profile.transitionColor, color: profile.transitionColor }}
                  >
                    Flagship {idx + 1} of {allBrandFlagships.length}
                  </span>
                  <span className="badge badge-verified">{brand.name}</span>
                </div>
                <h2 className="vehicle-card-title">{vehicle.name}</h2>
                <dl className="vehicle-card-metrics">
                  <div>
                    <dt>Price (Example)</dt>
                    <dd>{vehicle.legacyDetails.startingPrice || 'Example'}</dd>
                  </div>
                  <div>
                    <dt>Range</dt>
                    <dd>{vehicle.legacyDetails.rangeSummary || 'See specs'}</dd>
                  </div>
                </dl>
                <div style={{ marginTop: 'auto', paddingTop: 8 }}>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ width: '100%', padding: '10px 16px', fontSize: '0.82rem' }}
                    onClick={(e) => openSpecSheet(vehicle.slug, e.currentTarget)}
                  >
                    Inspect {vehicle.name}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* In-Place Specification Sheet Overlay (no full reload, synced to browser history) */}
      {selectedVehicle && (
        <SpecSheetOverlay
          vehicle={selectedVehicle}
          brand={selectedBrand}
          modelAsset={selectedAsset}
          onClose={closeSpecSheet}
        />
      )}
    </section>
  );
}
