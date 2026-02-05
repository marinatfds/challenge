import { memo } from 'react';
import { BarChart } from '@mui/x-charts/BarChart';
import type { EquipmentStatus } from '../types';

export interface HealthDataItem {
  id: string;
  name: string;
  status: EquipmentStatus;
  value: number;
}

const STATUS_COLORS: Record<EquipmentStatus, string> = {
  Critical: '#ea4335',
  Warning: '#f9ab00',
  Running: '#34a853',
  Offline: '#e57373',
};

interface HealthStatusBarChartProps {
  data: HealthDataItem[];
}

export const HealthStatusBarChart = memo(function HealthStatusBarChart({
  data,
}: HealthStatusBarChartProps) {
  if (data.length === 0) return null;

  const labels = data.map((d) => d.name || d.id);
  const values = data.map((d) => d.value);
  const colors = data.map((d) => STATUS_COLORS[d.status]);

  return (
    <div className="health-chart-wrapper">
      <BarChart
        layout="horizontal"
        height={Math.max(200, data.length * 36)}
        margin={{ top: 20, right: 30, bottom: 20, left: 140 }}
        yAxis={[
          {
            scaleType: 'band',
            data: labels,
            label: 'Equipment ID',
            valueFormatter: (value: string) => value,
            tickLabelStyle: { fontSize: 12 },
            width: 140,
            colorMap: {
              type: 'ordinal',
              values: labels,
              colors,
            },
          },
        ]}
        xAxis={[
          {
            scaleType: 'linear',
            tickLabelStyle: { fontSize: 11 },
          },
        ]}
        series={[
          {
            data: values,
            label: 'Health',
            valueFormatter: (v: number | null) => (v != null ? String(v) : ''),
          },
        ]}
        barLabel="value"
        grid={{ vertical: true, horizontal: false }}
        hideLegend
        sx={{
          '& .MuiChartsAxis-line': { stroke: '#dadce0' },
          '& .MuiChartsAxis-tick': { stroke: '#dadce0' },
          '& .MuiChartsAxis-tickLabel': { fill: '#5f6368' },
          '& .MuiChartsGrid-line': { stroke: '#dadce0', strokeDasharray: '3 3' },
          '& .MuiChartsBar-bar': { rx: 4 },
          overflow: 'visible',
        }}
      />
    </div>
  );
});
