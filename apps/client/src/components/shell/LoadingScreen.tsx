import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { Play, Volume2 } from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext.js';

export interface LoadingScreenProps {
  onStart?: (withAudio: boolean) => void;
}

export function LoadingScreen({ onStart }: LoadingScreenProps) {
  const { brands, vehicles, loading, startExperience } = useCatalog();
  const progress = loading ? 88 : 100;

  const handleStart = (withAudio: boolean) => {
    startExperience(withAudio);
    onStart?.(withAudio);
  };

  return (
    <div
      className="loading-screen"
      role="dialog"
      aria-modal="true"
      aria-labelledby="loading-screen-title"
    >
      <div className="loading-card">
        <p className="eyebrow">Top EV Car Repository · India</p>
        <h1
          id="loading-screen-title"
          className="display-heading"
          style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)' }}
        >
          Electric Showcase
        </h1>
        <p className="lead-copy" style={{ marginInline: 'auto' }}>
          Explore all {brands.length} verified EV brand flagships and {vehicles.length} electric
          models across the flooded tunnel, coastal sea road, and 3D showroom.
        </p>

        <div
          className="loading-progress-track"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Catalog readiness"
        >
          <div className="loading-progress-bar" style={{ width: `${progress}%` }} />
        </div>

        <p className="loading-meta">
          {loading
            ? `Ready (${brands.length} brands · ${vehicles.length} models) — syncing live API...`
            : `Ready — ${brands.length} brands · ${vehicles.length} models verified`}
        </p>

        <div className="loading-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={() => handleStart(false)}
          >
            <Play size={16} aria-hidden="true" />
            Start
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => handleStart(true)}
          >
            <Volume2 size={16} aria-hidden="true" />
            Start with Ambient Audio
          </button>
        </div>

        <p className="loading-disclaimer">{MANDATORY_DISCLAIMERS.header}</p>
      </div>
    </div>
  );
}
