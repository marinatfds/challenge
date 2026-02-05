import type { Equipment, EquipmentDetail, Alert, TimeSeriesPoint, MetricHistory } from '../types';
import {
  mockEquipment,
  mockEquipmentDetails,
  getMockHistory,
  getMockHistoryAll,
  generateMockAlerts,
} from './mockData';

const BASE_URL = '/api';

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, options);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json() as Promise<T>;
}

export const api = {
  async getEquipment(): Promise<Equipment[]> {
    return fetchApi<Equipment[]>('/equipment');
  },

  async getEquipmentById(id: string): Promise<EquipmentDetail | null> {
    return fetchApi<EquipmentDetail | null>(`/equipment/${id}`);
  },

  async getEquipmentHistory(
    id: string,
    metric: string,
    range: string = '2h'
  ): Promise<TimeSeriesPoint[]> {
    return fetchApi<TimeSeriesPoint[]>(
      `/equipment/${id}/history?metric=${metric}&range=${range}`
    );
  },

  async getEquipmentHistoryAll(id: string, range: string = 'day'): Promise<MetricHistory> {
    return fetchApi<MetricHistory>(
      `/equipment/${id}/history?metric=all&range=${range}`
    );
  },

  async getAlerts(severity?: string, equipmentId?: string): Promise<Alert[]> {
    const params = new URLSearchParams();
    if (severity) params.set('severity', severity);
    if (equipmentId) params.set('equipmentId', equipmentId);
    return fetchApi<Alert[]>(`/alerts?${params}`);
  },
};

export const mockApi = {
  getEquipment: (): Promise<Equipment[]> =>
    Promise.resolve(JSON.parse(JSON.stringify(mockEquipment))),

  getEquipmentById: (id: string): Promise<EquipmentDetail | null> => {
    const detail = mockEquipmentDetails[id];
    return Promise.resolve(detail ? JSON.parse(JSON.stringify(detail)) : null);
  },

  getEquipmentHistory: (
    id: string,
    metric: string,
    range: string = '2h'
  ): Promise<TimeSeriesPoint[]> =>
    Promise.resolve(getMockHistory(id, metric, range)),

  getEquipmentHistoryAll: (id: string, range: string = 'day'): Promise<MetricHistory> =>
    Promise.resolve(getMockHistoryAll(id, range)),

  getAlerts: (severity?: string, equipmentId?: string): Promise<Alert[]> => {
    const sev = severity as 'Low' | 'Medium' | 'High' | undefined;
    return Promise.resolve(generateMockAlerts(equipmentId, sev));
  },
};
