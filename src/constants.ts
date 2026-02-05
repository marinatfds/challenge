import type { EquipmentStatus, AlertSeverity } from './types';

export const STATUS_ORDER: Record<EquipmentStatus, number> = {
  Critical: 0,
  Warning: 1,
  Running: 2,
  Offline: 3,
};

export const SEVERITY_ORDER: Record<AlertSeverity, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};
