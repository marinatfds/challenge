export type EquipmentStatus = 'Running' | 'Warning' | 'Critical' | 'Offline';
export type AlertSeverity = 'Low' | 'Medium' | 'High';

export interface EquipmentValues {
  pressure: number;
  temperature: number;
  vibration: number;
  energy?: number;
}

export interface Equipment {
  id: string;
  name: string;
  status: EquipmentStatus;
  lastUpdate: string;
  values: EquipmentValues;
  alertCounts: {
    low: number;
    medium: number;
    high: number;
  };
}

export interface EquipmentDetail extends Equipment {
  limits?: {
    pressureMin: number;
    pressureMax: number;
    temperatureMin: number;
    temperatureMax: number;
    vibrationMax: number;
  };
  metadata?: Record<string, string>;
}

export interface Alert {
  id: string;
  equipmentId: string;
  equipmentName?: string;
  severity: AlertSeverity;
  timestamp: string;
  message: string;
  recommendedAction: string;
}

export interface TimeSeriesPoint {
  timestamp: string;
  value: number;
}

export interface MetricHistory {
  temperature: TimeSeriesPoint[];
  pressure: TimeSeriesPoint[];
  vibration: TimeSeriesPoint[];
  energy: TimeSeriesPoint[];
}

export interface RealtimeUpdate {
  type: 'equipment_update' | 'new_alert';
  equipmentId?: string;
  values?: Partial<EquipmentValues>;
  status?: EquipmentStatus;
  lastUpdate?: string;
  alertCounts?: Equipment['alertCounts'];
  alert?: Alert;
}
