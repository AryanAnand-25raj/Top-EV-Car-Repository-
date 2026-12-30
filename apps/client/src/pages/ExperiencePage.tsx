import { lazy, Suspense, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext.js';
import { detectWebGLSupport, resolveAssetUrl } from '../lib/assets.js';
import { useExperienceScroll } from '../experience/animation/useExperienceScroll.js';
import {
  evaluateExperienceTimeline,
  STAGE_NAV_POINTS,
} from '../experience/animation/drive-timeline.js';
import { GearSelector } from '../components/gear-selector/GearSelector.js';
import { SpeedStreaks } from '../components/gear-selector/SpeedStreaks.js';
import { SpeedometerHud } from '../components/speedometer/SpeedometerHud.js';
import { LetterRiseTitle } from '../components/speedometer/LetterRiseTitle.js';
import { DetailChapterOverlay } from '../components/chapters/DetailChapterOverlay.js';

const LazyExperienceCanvas3D = lazy(() =>
  import('../experience/ExperienceCanvas3D.js').then((m) => ({
    default: m.ExperienceCanvas3D,
  }))
);

function detectTier(): 'high' | 'mobile' {
  if (typeof window === 'undefined') return 'high';
  return window.innerWidth < 820 ? 'mobile' : 'high';
}

export function ExperiencePage() {
  const {
    activeEntry,
    featured,
    allBrandFlagships,
    activeBank,
    setActiveBank,
    selectFlagshipByVehicleSlug,
    activeGearSlot,
    setActiveGearSlot,
    assignVehicleToGearSlot,
    reducedMotion,
    vehicles,
  } = useCatalog();
  const navigate = useNavigate();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const qualityTier = useMemo(() => detectTier(), []);
  const webglSupported = useMemo(() => detectWebGLSupport(), []);
  const { progressRef, progress, scrollToProgress } = useExperienceScroll(
    trackRef,
    reducedMotion
  );

  // Lazily warm secondary verified GLBs only after idle when WebGL is supported
  useEffect(() => {
    if (!webglSupported) return;
    const secondaryUrls = featured
      .filter(
        (entry) =>
          entry.gearSlot !== activeGearSlot &&
          entry.modelAsset &&
          entry.modelAsset.source !== 'procedural-fallback'
      )
      .map((entry) => entry.modelAsset?.optimizedGlb || entry.modelAsset?.localGlb)
      .filter((u): u is string => Boolean(u));

    if (secondaryUrls.length === 0) return;

    const timer = window.setTimeout(() => {
      void import('../experience/assets/glb-loader.js').then(({ vehicleGlbCache }) => {
        for (const url of secondaryUrls) {
          vehicleGlbCache.preload(url);
        }
      });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [featured, activeGearSlot, webglSupported]);

  if (!activeEntry) {
    return null;
  }

  const { vehicle, brand, modelAsset, profile } = activeEntry;
  const frame = evaluateExperienceTimeline(progress, vehicle);

  const staticBackdrop = (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: `radial-gradient(circle at 50% 45%, color-mix(in srgb, ${profile.transitionColor} 20%, transparent), #04070e 70%)`,
      }}
    >
      <img
        src={resolveAssetUrl(vehicle.legacyDetails.image)}
        alt={vehicle.legacyDetails.imageAlt}
        style={{
          width: 'min(760px, 86vw)',
          maxHeight: '56vh',
          objectFit: 'cover',
          borderRadius: 18,
          opacity: 0.48,
          border: '1px solid rgba(148,163,184,0.22)',
        }}
      />
    </div>
  );

  return (
    <div
      ref={trackRef}
      style={{
        position: 'relative',
        height: '660vh',
      }}
      aria-label="Interactive 3D EV tunnel, coastal drive, and dealership experience"
    >
      <section
        style={{
          position: 'sticky',
          top: 'var(--header-height)',
          height: 'calc(100vh - var(--header-height))',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', inset: 0 }}>
          {webglSupported ? (
            <Suspense fallback={staticBackdrop}>
              <LazyExperienceCanvas3D
                qualityTier={qualityTier}
                frame={frame}
                vehicle={vehicle}
                brand={brand}
                modelAsset={modelAsset}
                profile={profile}
                vehicleKey={`${activeBank}-${activeGearSlot}-${vehicle.slug}`}
                progressRef={progressRef}
                progress={progress}
                reducedMotion={reducedMotion}
              />
            </Suspense>
          ) : (
            staticBackdrop
          )}
        </div>

        {/* Exactly 3 thin braking speed streaks in entering car's own color, 0.08s stagger */}
        <SpeedStreaks
          triggerKey={`${activeBank}-${activeGearSlot}-${vehicle.slug}`}
          color={profile.transitionColor}
          reducedMotion={reducedMotion}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 20,
            pointerEvents: 'none',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: 'clamp(14px, 2.4vw, 32px)',
          }}
        >
          {/* Top Row: Flagship Brand Title + Per-Chapter Editorial Card / Dealership Handoff */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div style={{ maxWidth: 540, pointerEvents: 'auto' }}>
              <p className="eyebrow" data-testid="experience-stage-label">
                {brand.name} · Bank {activeBank + 1} / Gear {activeEntry.gearSlot} ·{' '}
                {frame.stageLabel}
              </p>
              <LetterRiseTitle text={vehicle.name} reducedMotion={reducedMotion} />
              <p className="lead-copy" style={{ fontSize: '0.92rem', marginTop: 6 }}>
                {vehicle.legacyDetails.rangeSummary
                  ? `${vehicle.bodyStyle} · ${vehicle.legacyDetails.rangeSummary}`
                  : vehicle.bodyStyle}
              </p>

              {/* Drive stage jump bar */}
              <div
                className="chapter-stepper"
                style={{ marginTop: 10 }}
                role="group"
                aria-label="Jump to drive stage"
              >
                {STAGE_NAV_POINTS.map((pt) => (
                  <button
                    key={pt.stage}
                    type="button"
                    className={`chapter-step-pill${frame.stage === pt.stage ? ' active' : ''}`}
                    onClick={() => scrollToProgress(pt.progress)}
                  >
                    {pt.label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ pointerEvents: 'auto' }}>
              {frame.showroomHandoffReady ? (
                <aside
                  className="surface-panel"
                  style={{ maxWidth: 380, padding: '18px 20px' }}
                  data-testid="showroom-handoff-card"
                >
                  <p className="eyebrow">Dealership Door Open</p>
                  <h2 className="section-heading" style={{ fontSize: '1.55rem' }}>
                    Enter the 3D Showroom
                  </h2>
                  <p className="lead-copy" style={{ fontSize: '0.88rem', marginTop: 8 }}>
                    All 21 brand flagships await on rotating turntables with floating price labels
                    and in-place spec sheets.
                  </p>
                  <div style={{ marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => navigate('/showroom')}
                    >
                      Enter Showroom
                      <ArrowRight size={16} aria-hidden="true" />
                    </button>
                    <Link to={`/showroom/${vehicle.slug}`} className="btn-secondary">
                      Open Spec Sheet
                    </Link>
                  </div>
                </aside>
              ) : (
                <DetailChapterOverlay
                  vehicle={vehicle}
                  progress={progress}
                  onJumpToProgress={scrollToProgress}
                />
              )}
            </div>
          </div>

          {/* Bottom Row: H-Pattern Gear Stick (left), 21-Brand Flagship Dock (center), Speedometer Scroll Gauge (right) */}
          <div className="experience-bottom-dock">
            <div style={{ pointerEvents: 'auto' }}>
              <GearSelector
                featured={featured}
                allVehicles={vehicles}
                activeSlot={activeGearSlot}
                onSelectSlot={setActiveGearSlot}
                activeBank={activeBank}
                onSelectBank={setActiveBank}
                onAssignVehicle={assignVehicleToGearSlot}
                accentColor={profile.transitionColor}
                reducedMotion={reducedMotion}
              />
            </div>

            {/* Direct 21-Brand Flagship Selector Strip (every single brand's top car 1 click away) */}
            <nav
              className="brand-flagship-strip"
              aria-label="Top flagship EV of every one of the 21 brands"
              data-testid="brand-flagship-strip"
            >
              <span className="brand-flagship-strip-label">
                21 Brand Flagships ({allBrandFlagships.length})
              </span>
              <div className="brand-flagship-pills">
                {allBrandFlagships.map((entry) => {
                  const isActive = entry.vehicle.slug === vehicle.slug;
                  return (
                    <button
                      key={entry.vehicle.slug}
                      type="button"
                      className={`brand-flagship-pill${isActive ? ' active' : ''}`}
                      aria-pressed={isActive}
                      onClick={() => selectFlagshipByVehicleSlug(entry.vehicle.slug)}
                    >
                      <span
                        className="brand-flagship-dot"
                        style={{ backgroundColor: entry.profile.transitionColor }}
                        aria-hidden="true"
                      />
                      <span className="brand-flagship-brand">{entry.brand.name}</span>
                      <span className="brand-flagship-model">{entry.vehicle.name}</span>
                    </button>
                  );
                })}
              </div>
            </nav>

            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: 12,
                pointerEvents: 'auto',
              }}
            >
              <SpeedometerHud progress={progress} accentColor={profile.transitionColor} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <Link to="/showroom" className="btn-primary">
                  Showroom
                </Link>
                <Link to="/catalog" className="btn-secondary">
                  All {vehicles.length} EVs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
