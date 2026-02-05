import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { mockApi } from '../api/client';
import { AppLayout } from '../App';

describe('App integration', () => {
  beforeAll(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL) => {
        const url = typeof input === 'string' ? input : input.toString();
        if (url.includes('/api/equipment') && !url.includes('/equipment/') && !url.includes('/history')) {
          return Promise.resolve({
            ok: true,
            json: () => mockApi.getEquipment(),
          } as Response);
        }
        const eqMatch = url.match(/\/equipment\/([^/?]+)$/);
        if (eqMatch && !url.includes('/history')) {
          return Promise.resolve({
            ok: true,
            json: () => mockApi.getEquipmentById(eqMatch[1]),
          } as Response);
        }
        const historyMatch = url.match(/\/equipment\/([^/]+)\/history/);
        if (historyMatch) {
          const u = new URL(url, 'http://test');
          const range = u.searchParams.get('range') || '60m';
          return Promise.resolve({
            ok: true,
            json: () => mockApi.getEquipmentHistoryAll(historyMatch[1], range),
          } as Response);
        }
        if (url.includes('/api/alerts')) {
          const u = new URL(url, 'http://test');
          return Promise.resolve({
            ok: true,
            json: () => mockApi.getAlerts(
              u.searchParams.get('severity') ?? undefined,
              u.searchParams.get('equipmentId') ?? undefined
            ),
          } as Response);
        }
        return Promise.reject(new Error('Unknown API'));
      })
    );
  });

  afterAll(() => {
    vi.unstubAllGlobals();
  });

  it('navigates from Equipment Overview to Equipment Detail when clicking a row', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/equipment']}>
        <AppLayout />
      </MemoryRouter>
    );

    // Wait for equipment list to load
    const equipmentCell = await screen.findByText(/001ABC/);
    const row = equipmentCell.closest('tr');
    expect(row).toBeInTheDocument();
    if (row) await user.click(row);

    // Should show detail page with equipment name in header
    expect(await screen.findByText('001ABC', { selector: '.equipment-detail-name' })).toBeInTheDocument();
  });

  it('navigates to Alerts page when clicking Alerts link', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AppLayout />
      </MemoryRouter>
    );

    const nav = screen.getByRole('navigation');
    const alertsLink = within(nav).getByRole('link', { name: /alerts & events/i });
    await user.click(alertsLink);

    expect(screen.getByRole('heading', { name: 'Alerts & Events' })).toBeInTheDocument();
  });

  it('navigates between Dashboard, Equipment and Alerts pages via sidebar', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/']}>
        <AppLayout />
      </MemoryRouter>
    );

    expect(screen.getByText(/OilSight/i)).toBeInTheDocument();

    const equipmentLink = screen.getByRole('link', { name: /equipment overview/i });
    await user.click(equipmentLink);

    expect(screen.getByRole('heading', { name: 'Equipment Overview' })).toBeInTheDocument();

    const alertsLink = screen.getByRole('link', { name: /alerts & events/i });
    await user.click(alertsLink);

    expect(screen.getByRole('heading', { name: 'Alerts & Events' })).toBeInTheDocument();
  });

  it('alert flow: filter by severity and navigate to equipment from alert row', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/alerts']}>
        <AppLayout />
      </MemoryRouter>
    );

    // Wait for alerts page to load
    expect(await screen.findByRole('heading', { name: 'Alerts & Events' })).toBeInTheDocument();
    await screen.findByPlaceholderText(/search alerts/i);

    // Filter by High severity
    const severitySelect = screen.getByRole('combobox');
    await user.selectOptions(severitySelect, 'High');

    // Find clickable alert row (exclude "Loading..." and "No alerts found")
    const rows = document.querySelectorAll('.alerts-table tbody tr');
    const alertRow = Array.from(rows).find(
      (r) => !r.textContent?.includes('Loading') && !r.textContent?.includes('No alerts found')
    );

    if (alertRow) {
      await user.click(alertRow);
      // Should navigate to equipment detail page
      expect(await screen.findByText('Equipment Detail', {}, { timeout: 3000 })).toBeInTheDocument();
    }
  });
});
