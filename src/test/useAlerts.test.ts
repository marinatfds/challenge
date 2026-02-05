import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import type { Alert } from '../types';
import { useAlerts } from '../hooks/useAlerts';

const mockAlerts: Alert[] = [
  {
    id: 'alert-1',
    equipmentId: '001ABC',
    equipmentName: 'Pump-101',
    severity: 'High',
    timestamp: '2025-02-04T10:30:00.000Z',
    message: 'Critical threshold exceeded',
    recommendedAction: 'Stop equipment if safe',
  },
];

const mockGetAlerts = vi.fn();
vi.mock('../api/client', () => ({
  api: {
    getAlerts: (...args: unknown[]) => mockGetAlerts(...args),
  },
}));

describe('useAlerts', () => {
  beforeEach(() => {
    mockGetAlerts.mockResolvedValue(mockAlerts);
  });

  it('returns loading true initially, then alerts after fetch', async () => {
    const { result } = renderHook(() => useAlerts());

    expect(result.current.loading).toBe(true);
    expect(result.current.alerts).toEqual([]);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.alerts).toEqual(mockAlerts);
  });

  it('calls getAlerts with equipmentId when provided', async () => {
    renderHook(() => useAlerts('001ABC'));

    await waitFor(() => {
      expect(mockGetAlerts).toHaveBeenCalledWith(undefined, '001ABC');
    });
  });

  it('calls getAlerts without equipmentId when not provided', async () => {
    renderHook(() => useAlerts());

    await waitFor(() => {
      expect(mockGetAlerts).toHaveBeenCalledWith(undefined, undefined);
    });
  });
});
