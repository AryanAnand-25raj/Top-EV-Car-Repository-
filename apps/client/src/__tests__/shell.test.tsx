import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { CatalogProvider } from '../context/CatalogContext.js';
import { AppRoutes } from '../App.js';

afterEach(() => {
  cleanup();
});

function renderAtRoute(initialRoute: string) {
  return render(
    <CatalogProvider>
      <MemoryRouter initialEntries={[initialRoute]}>
        <AppRoutes />
      </MemoryRouter>
    </CatalogProvider>
  );
}

describe('Task 7 — React application shell, routing, disclaimers & fallback states', () => {
  it('displays the mandatory verbatim header disclaimer and explicit Start button on the loading screen', async () => {
    renderAtRoute('/');

    expect(screen.getByTestId('header-disclaimer').textContent).toBe(
      MANDATORY_DISCLAIMERS.header
    );

    const startBtn = await screen.findByRole('button', { name: /^Start$/i });
    await waitFor(() => expect(startBtn.hasAttribute('disabled')).toBe(false));

    fireEvent.click(startBtn);

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
  });

  it('renders all 21 brands and 51 vehicles in /catalog with brand filtering and search', async () => {
    renderAtRoute('/catalog');

    expect(await screen.findByText(/21 Brands · 51 EVs/i)).toBeTruthy();
    expect(screen.getByText(/Showing 51 of 51 models/i)).toBeTruthy();

    const searchInput = screen.getByLabelText(/Search EV models or brands/i);
    fireEvent.change(searchInput, { target: { value: 'Ebella' } });
    expect(screen.getByText(/Showing 1 of 51 models/i)).toBeTruthy();
    expect(screen.getByRole('heading', { name: /Urban Cruiser EV \(Ebella\)/i })).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Filter by brand'), {target:{value:'bmw'}});
    expect(screen.getByText(/No cars match/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', {name:'Reset'}));
    expect(screen.getByText(/Showing 51 of 51 models/i)).toBeTruthy();
    const list = screen.getByRole('button', {name:'List view'});
    fireEvent.click(list);
    expect(list.getAttribute('aria-pressed')).toBe('true');
  });

  it('renders /vehicle/:slug with verbatim specs disclaimer and Back to showroom navigation', async () => {
    renderAtRoute('/vehicle/hyundai-ioniq-5');

    expect(await screen.findByRole('heading', { name: /Ioniq 5/i })).toBeTruthy();
    expect(screen.getByTestId('specs-disclaimer').textContent).toBe(
      MANDATORY_DISCLAIMERS.specifications
    );
    expect(screen.getByRole('link', { name: /Back to showroom/i })).toBeTruthy();
  });

  it('renders /credits with attribution rows for all 51 vehicles and Mercedes audit discrepancy', async () => {
    renderAtRoute('/credits');

    expect(await screen.findByRole('heading', { name: /Credits & Licenses/i })).toBeTruthy();
    expect(screen.getByText(/3D Model Asset Registry \(51\)/i)).toBeTruthy();
    expect(screen.getAllByText(/mercedes-benz/i).length).toBeGreaterThanOrEqual(5);
  });
});
