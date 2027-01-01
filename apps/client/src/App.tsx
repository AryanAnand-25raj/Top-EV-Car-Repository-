import { useLayoutEffect, useRef } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation, useNavigationType } from 'react-router-dom';
import { CatalogProvider } from './context/CatalogContext.js';
import { ErrorBoundary } from './components/shell/ErrorBoundary.js';
import { AppShell } from './components/shell/AppShell.js';
import { ExperiencePage } from './pages/ExperiencePage.js';
import { ShowroomPage } from './pages/ShowroomPage.js';
import { CatalogPage } from './pages/CatalogPage.js';
import { VehicleDetailPage } from './pages/VehicleDetailPage.js';
import { CreditsPage } from './pages/CreditsPage.js';

function NotFoundPage() {
  return (
    <section className="page-container" aria-labelledby="not-found-heading">
      <div className="surface-panel">
        <p className="eyebrow">404 · Route Not Found</p>
        <h1 id="not-found-heading" className="section-heading">
          This route does not exist.
        </h1>
        <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
          <Link to="/" className="btn-primary">
            Return home
          </Link>
          <Link to="/catalog" className="btn-secondary">
            Open Catalog
          </Link>
        </div>
      </div>
    </section>
  );
}

export function AppRoutes() {
  const location = useLocation();
  const navigation = useNavigationType();
  const page = location.pathname.split('/')[1];
  const previousPage = useRef(page);
  useLayoutEffect(() => {
    // Keep in-place showroom inspections and browser history at their existing position.
    if (previousPage.current !== page && navigation === 'PUSH' && window.scrollY) {
      window.scrollTo(0, 0);
    }
    previousPage.current = page;
  }, [page, navigation]);
  const isExperienceRoute = location.pathname === '/' || location.pathname === '/drive';

  return (
    <AppShell showIntroGate={isExperienceRoute}>
      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<CatalogPage home />} />
          <Route path="/drive" element={<ExperiencePage />} />
          <Route path="/showroom" element={<ShowroomPage />} />
          <Route path="/showroom/:slug" element={<ShowroomPage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/vehicle/:slug" element={<VehicleDetailPage />} />
          <Route path="/credits" element={<CreditsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </ErrorBoundary>
    </AppShell>
  );
}

export function App() {
  const baseUrl = import.meta.env.BASE_URL || '/';
  const basename = baseUrl === '/' ? undefined : baseUrl.replace(/\/+$/, '');

  return (
    <CatalogProvider>
      <BrowserRouter basename={basename}>
        <AppRoutes />
      </BrowserRouter>
    </CatalogProvider>
  );
}
