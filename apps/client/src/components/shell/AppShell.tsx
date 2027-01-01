import React from 'react';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { useCatalog } from '../../context/CatalogContext.js';
import { HudHeader } from './HudHeader.js';
import { LoadingScreen } from './LoadingScreen.js';

export interface AppShellProps {
  children: React.ReactNode;
  showIntroGate?: boolean;
}

export function AppShell({ children, showIntroGate = false }: AppShellProps) {
  const { hasStarted, error, retryLoad, reducedMotion } = useCatalog();

  return (
    <div className="studio" data-motion={reducedMotion ? 'reduced' : 'full'} data-intro={showIntroGate && !hasStarted}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <HudHeader />

      {showIntroGate && !hasStarted && <LoadingScreen />}

      <main id="main-content" className="app-main" data-motion={reducedMotion ? 'reduced' : 'full'} tabIndex={-1}>
        {error ? (
          <section className="page-container" role="alert">
            <div className="surface-panel">
              <p className="eyebrow">Catalog Notice</p>
              <h1 className="section-heading">Unable to reach catalog service</h1>
              <p className="lead-copy">{error}</p>
              <button
                type="button"
                className="btn-primary"
                style={{ marginTop: 18 }}
                onClick={retryLoad}
              >
                Retry Connection
              </button>
            </div>
          </section>
        ) : (
          children
        )}
      </main>

      <footer className="app-footer">
        <div className="app-footer-inner">
          <span>{MANDATORY_DISCLAIMERS.header}</span>
          <span>{MANDATORY_DISCLAIMERS.specifications}</span>
        </div>
      </footer>
    </div>
  );
}
