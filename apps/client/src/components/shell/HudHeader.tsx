import { NavLink } from 'react-router-dom';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext.js';

export function HudHeader() {
  const {
    vehicles,
    dataSource,
    audioEnabled,
    toggleAudio,
    reducedMotion,
    toggleReducedMotion,
  } = useCatalog();

  return (
    <header className="hud-header">
      <div className="hud-brand-group">
        <NavLink to="/" className="hud-brand-mark">
          <span className="hud-brand-dot" aria-hidden="true" />
          <span>Top EV Repository</span>
        </NavLink>
        <p className="hud-disclaimer" data-testid="header-disclaimer">
          {MANDATORY_DISCLAIMERS.header}
        </p>
      </div>

      <nav className="hud-nav" aria-label="Primary navigation">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `hud-nav-link${isActive ? ' active' : ''}`}
        >
          Experience
        </NavLink>
        <NavLink
          to="/showroom"
          className={({ isActive }) => `hud-nav-link${isActive ? ' active' : ''}`}
        >
          Showroom
        </NavLink>
        <NavLink
          to="/catalog"
          className={({ isActive }) => `hud-nav-link${isActive ? ' active' : ''}`}
        >
          Catalog ({vehicles.length})
        </NavLink>
        <NavLink
          to="/credits"
          className={({ isActive }) => `hud-nav-link${isActive ? ' active' : ''}`}
        >
          Credits
        </NavLink>
      </nav>

      <div className="hud-controls">
        <span className="badge" title="Active catalog data source">
          {dataSource === 'api' ? 'Live API' : 'Verified Snapshot'}
        </span>
        <button
          type="button"
          className="hud-pill-btn"
          onClick={toggleReducedMotion}
          aria-pressed={reducedMotion}
          aria-label={reducedMotion ? 'Enable full motion' : 'Enable reduced motion'}
        >
          <Sparkles size={14} aria-hidden="true" />
          <span>{reducedMotion ? 'Reduced Motion' : 'Full Motion'}</span>
        </button>
        <button
          type="button"
          className="hud-pill-btn"
          onClick={toggleAudio}
          aria-pressed={audioEnabled}
          aria-label={audioEnabled ? 'Mute ambient audio' : 'Unmute ambient audio'}
        >
          {audioEnabled ? (
            <Volume2 size={14} aria-hidden="true" />
          ) : (
            <VolumeX size={14} aria-hidden="true" />
          )}
          <span>{audioEnabled ? 'Sound On' : 'Sound Off'}</span>
        </button>
      </div>
    </header>
  );
}
