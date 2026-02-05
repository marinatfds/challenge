import type { RealtimeUpdate, EquipmentValues, EquipmentStatus, Alert } from '../types';
import { mockEquipment } from './mockData';

type Listener = (update: RealtimeUpdate) => void;

const listeners = new Set<Listener>();
let intervalId: ReturnType<typeof setInterval> | null = null;
const POLL_INTERVAL_MS = 2000;

function randomInRange(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function simulateEquipmentUpdate(): RealtimeUpdate {
  const eq = mockEquipment[Math.floor(Math.random() * mockEquipment.length)];

  const values: Partial<EquipmentValues> = {
    pressure: randomInRange(2, 8),
    temperature: randomInRange(60, 120),
    vibration: randomInRange(0.5, 4),
    energy: randomInRange(100, 500),
  };

  const statuses: EquipmentStatus[] = ['Running', 'Warning', 'Critical', 'Offline'];
  const status = Math.random() < 0.1
    ? statuses[Math.floor(Math.random() * statuses.length)]
    : eq.status;

  const alertCounts = { ...eq.alertCounts };
  if (Math.random() < 0.15) {
    const sev = ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as keyof typeof alertCounts;
    alertCounts[sev] = Math.min(5, alertCounts[sev] + 1);
  }

  return {
    type: 'equipment_update',
    equipmentId: eq.id,
    values,
    status,
    lastUpdate: new Date().toISOString(),
    alertCounts,
  };
}

function simulateNewAlert(): RealtimeUpdate {
  const eq = mockEquipment[Math.floor(Math.random() * mockEquipment.length)];
  const severities = ['Low', 'Medium', 'High'] as const;
  const severity = severities[Math.floor(Math.random() * 3)];

  const alert: Alert = {
    id: `alert-${Date.now()}`,
    equipmentId: eq.id,
    equipmentName: eq.name,
    severity,
    timestamp: new Date().toISOString(),
    message: `Simulated ${severity} alert for ${eq.name}`,
    recommendedAction: 'Monitor and review',
  };

  return {
    type: 'new_alert',
    equipmentId: eq.id,
    alert,
  };
}

function emitUpdate(): void {
  const update = Math.random() < 0.3 ? simulateNewAlert() : simulateEquipmentUpdate();
  listeners.forEach((fn) => fn(update));
}

export const realtimeStream = {
  subscribe(listener: Listener): () => void {
    listeners.add(listener);
    if (!intervalId) {
      intervalId = setInterval(emitUpdate, POLL_INTERVAL_MS);
    }
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0 && intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };
  },

  getEquipmentSnapshot() {
    return JSON.parse(JSON.stringify(mockEquipment));
  },
};
