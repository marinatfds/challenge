import type { Equipment, EquipmentDetail, Alert, TimeSeriesPoint, AlertSeverity, MetricHistory } from '../types';

const EQUIPMENT_IDS = ['001ABC', '002XYZ', '003ABC', '004DEF', '005XYZ', '006POZ', '007NIC'];
const STATUSES = ['Running', 'Warning', 'Critical', 'Offline'] as const;

function randomInRange(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

function generateTimeSeries(baseValue: number, points: number = 60): TimeSeriesPoint[] {
  const now = Date.now();
  return Array.from({ length: points }, (_, i) => {
    const timestamp = new Date(now - (points - i) * 60000).toISOString();
    const variation = randomInRange(-5, 5);
    return { timestamp, value: Math.max(0, baseValue + variation) };
  });
}

const EQUIPMENT_TYPES = ['Pump', 'Control Valve', 'Compressor', 'Turbine', 'Separator', 'Heater', 'Motor'];
export const mockEquipment: Equipment[] = EQUIPMENT_IDS.map((name, i) => ({
  id: name,
  name,
  status: STATUSES[i % STATUSES.length],
  lastUpdate: new Date(Date.now() - Math.random() * 60000).toISOString(),
  values: {
    pressure: randomInRange(2, 8),
    temperature: randomInRange(60, 120),
    vibration: randomInRange(0.5, 4),
    energy: randomInRange(100, 500),
  },
  alertCounts: {
    low: Math.floor(Math.random() * 3),
    medium: Math.floor(Math.random() * 2),
    high: Math.floor(Math.random() * 2),
  },
}));

export const mockEquipmentDetails: Record<string, EquipmentDetail> = Object.fromEntries(
  mockEquipment.map((eq, i) => [
    eq.id,
    {
      ...eq,
      limits: {
        pressureMin: 1,
        pressureMax: 10,
        temperatureMin: 50,
        temperatureMax: 150,
        vibrationMax: 5,
      },
      metadata: {
        location: ['Site A1', 'Platform A', 'Site B2', 'Platform C'][i % 4],
        equipmentType: EQUIPMENT_TYPES[i % EQUIPMENT_TYPES.length],
        manufacturer: 'Siemens Energy',
        installDate: '2022-03-15',
      },
    },
  ])
);

const ALERT_MESSAGES: Record<AlertSeverity, string[]> = {
  Low: ['Minor deviation detected', 'Maintenance due soon', 'Slight parameter drift'],
  Medium: ['Parameter approaching limit', 'Performance degradation', 'Inspection recommended'],
  High: ['Critical threshold exceeded', 'Immediate attention required', 'Shutdown recommended'],
};

const RECOMMENDED_ACTIONS: Record<AlertSeverity, string[]> = {
  Low: ['Schedule routine check', 'Monitor closely', 'Review logs'],
  Medium: ['Inspect equipment', 'Adjust parameters', 'Plan maintenance'],
  High: ['Stop equipment if safe', 'Contact operations', 'Emergency protocol'],
};

let alertIdCounter = 1;
export function generateMockAlerts(equipmentId?: string, severity?: AlertSeverity): Alert[] {
  const equipment = equipmentId
    ? mockEquipment.filter((e) => e.id === equipmentId)
    : mockEquipment;
  const severities: AlertSeverity[] = severity ? [severity] : ['Low', 'Medium', 'High'];

  return equipment.flatMap((eq) =>
    severities.flatMap((sev) =>
      Array.from({ length: Math.floor(Math.random() * 2) + 1 }, (_, i) => ({
        id: `alert-${alertIdCounter++}`,
        equipmentId: eq.id,
        equipmentName: eq.name,
        severity: sev,
        timestamp: new Date(Date.now() - Math.random() * 3600000).toISOString(),
        message: ALERT_MESSAGES[sev][i % ALERT_MESSAGES[sev].length],
        recommendedAction: RECOMMENDED_ACTIONS[sev][i % RECOMMENDED_ACTIONS[sev].length],
      }))
    )
  ).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export const mockAlerts = generateMockAlerts();

export function getMockHistory(equipmentId: string, metric: string, range: string): TimeSeriesPoint[] {
  const eq = mockEquipmentDetails[equipmentId];
  if (!eq) return [];
  const baseValue = (eq.values as unknown as Record<string, number>)[metric] ?? 50;
  const points = range === '60m' ? 60 : 30;
  return generateTimeSeries(baseValue, points);
}

function generateVariedValues(baseValue: number, variation: number, points: number): number[] {
  return Array.from({ length: points }, (_, i) => {
    const trend = Math.sin((i / points) * Math.PI * 2) * variation;
    const noise = randomInRange(-variation * 0.3, variation * 0.3);
    return Math.max(0, baseValue + trend + noise);
  });
}

function getHourlyTimestampsToday(): string[] {
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const currentHour = now.getHours();
  const points = currentHour + 1;
  return Array.from({ length: points }, (_, i) =>
    new Date(startOfDay.getTime() + i * 3600000).toISOString()
  );
}

export function getMockHistoryAll(equipmentId: string, range: string): MetricHistory {
  const eq = mockEquipmentDetails[equipmentId];
  if (!eq) {
    return {
      temperature: [],
      pressure: [],
      vibration: [],
      energy: [],
    };
  }
  const timestamps = range === 'day' ? getHourlyTimestampsToday() : (() => {
    const points = range === '60m' ? 60 : 30;
    const now = Date.now();
    return Array.from({ length: points }, (_, i) =>
      new Date(now - (points - i) * 60000).toISOString()
    );
  })();
  const points = timestamps.length;
  const toSeries = (values: number[]): TimeSeriesPoint[] =>
    timestamps.map((timestamp, i) => ({ timestamp, value: values[i] }));

  const { temperature, pressure, vibration, energy } = eq.values;
  return {
    temperature: toSeries(generateVariedValues(temperature, 40, points)),
    pressure: toSeries(generateVariedValues(pressure, 2.5, points)),
    vibration: toSeries(generateVariedValues(vibration, 1.5, points)),
    energy: toSeries(generateVariedValues(energy ?? 250, 150, points)),
  };
}
