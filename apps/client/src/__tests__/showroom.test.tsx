import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MANDATORY_DISCLAIMERS } from '@top-ev/shared';
import { CatalogProvider } from '../context/CatalogContext.js';
import { AppRoutes } from '../App.js';

afterEach(() => {
  cleanup();
});

function renderShowroom(initialPath = '/showroom') {
  return render(
    <CatalogProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <AppRoutes />
      </MemoryRouter>
    </CatalogProvider>
  );
}

describe('Task 16 — 3D Showroom & In-Place Spec Sheet Overlay', () => {
  it('opens an in-place spec sheet overlay without reloading showroom and closes cleanly via Back to showroom', async () => {
    renderShowroom('/showroom');

    expect(await screen.findByTestId('showroom-page')).toBeTruthy();
    expect(screen.queryByTestId('spec-sheet-overlay')).toBeNull();

    const inspectBtn = screen.getByRole('button', { name: /Inspect Porsche Taycan/i });
    fireEvent.click(inspectBtn);

    const overlay = await screen.findByTestId('spec-sheet-overlay');
    expect(overlay).toBeTruthy();
    expect(within(overlay).getByTestId('spec-sheet-disclaimer').textContent).toBe(
      MANDATORY_DISCLAIMERS.specifications
    );
    expect(within(overlay).getByTestId('spec-sheet-model-credits')).toBeTruthy();

    // Showroom page stays mounted in background (in-place transition, zero reload)
    expect(screen.getByTestId('showroom-page')).toBeTruthy();

    fireEvent.click(within(overlay).getByRole('button', { name: /Back to showroom/i }));
    await waitFor(() => {
      expect(screen.queryByTestId('spec-sheet-overlay')).toBeNull();
    });
  });

  it('supports direct browser deep-linking to /showroom/:slug and Escape key dismissal', async () => {
    renderShowroom('/showroom/hyundai-ioniq-5');

    const overlay = await screen.findByTestId('spec-sheet-overlay');
    expect(within(overlay).getByRole('heading', { name: /Ioniq 5/i })).toBeTruthy();

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByTestId('spec-sheet-overlay')).toBeNull();
    });
  });
});
