import { useState, useEffect } from 'react';
import type { Alert } from '../types';
import { api } from '../api/client';

export function useAlerts(equipmentId?: string) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    api.getAlerts(undefined, equipmentId)
      .then((data) => {
        if (!cancelled) setAlerts(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [equipmentId]);

  return { alerts, loading };
}
