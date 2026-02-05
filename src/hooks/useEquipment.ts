import { useState, useEffect, useCallback } from 'react';
import type { Equipment } from '../types';
import { api } from '../api/client';
import { realtimeStream } from '../api/realtimeStream';
import type { RealtimeUpdate } from '../types';

export function useEquipment() {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const applyUpdate = useCallback((update: RealtimeUpdate) => {
    if (update.type !== 'equipment_update' || !update.equipmentId) return;

    setEquipment((prev) =>
      prev.map((eq) => {
        if (eq.id !== update.equipmentId) return eq;
        return {
          ...eq,
          ...(update.values && {
            values: { ...eq.values, ...update.values },
          }),
          ...(update.status && { status: update.status }),
          ...(update.lastUpdate && { lastUpdate: update.lastUpdate }),
          ...(update.alertCounts && { alertCounts: update.alertCounts }),
        };
      })
    );
  }, []);

  useEffect(() => {
    let cancelled = false;

    api.getEquipment()
      .then((data) => {
        if (!cancelled) {
          setEquipment(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled)
          setError(err instanceof Error ? err.message : 'Failed to load equipment');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return realtimeStream.subscribe(applyUpdate);
  }, [applyUpdate]);

  return { equipment, loading, error };
}
