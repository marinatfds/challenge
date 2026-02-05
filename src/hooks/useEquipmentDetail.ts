import { useState, useEffect, useCallback } from 'react';
import type { EquipmentDetail, MetricHistory } from '../types';
import { api } from '../api/client';
import { realtimeStream } from '../api/realtimeStream';
import type { RealtimeUpdate } from '../types';

export function useEquipmentDetail(id: string | undefined) {
  const [equipment, setEquipment] = useState<EquipmentDetail | null>(null);
  const [history, setHistory] = useState<MetricHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const applyUpdate = useCallback(
    (update: RealtimeUpdate) => {
      if (!id || update.type !== 'equipment_update' || update.equipmentId !== id) return;

      setEquipment((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          ...(update.values && {
            values: { ...prev.values, ...update.values },
          }),
          ...(update.status && { status: update.status }),
          ...(update.lastUpdate && { lastUpdate: update.lastUpdate }),
          ...(update.alertCounts && { alertCounts: update.alertCounts }),
        };
      });
    },
    [id]
  );

  useEffect(() => {
    if (!id) {
      setEquipment(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      api.getEquipmentById(id),
      api.getEquipmentHistoryAll(id, '60m'),
    ])
      .then(([eqData, historyData]) => {
        if (!cancelled) {
          setEquipment(eqData);
          setHistory(historyData);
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
  }, [id]);

  useEffect(() => {
    return realtimeStream.subscribe(applyUpdate);
  }, [applyUpdate]);

  return { equipment, history, loading, error };
}
