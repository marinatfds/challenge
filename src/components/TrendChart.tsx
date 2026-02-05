import { memo } from 'react';
import { LineChart } from '@mui/x-charts/LineChart';
import type { MetricHistory } from '../types';

const SERIES_CONFIG = [
  { key: 'temperature' as const, label: 'Temperature', unit: '°C', color: '#1a73e8' },
  { key: 'pressure' as const, label: 'Pressure', unit: 'bar', color: '#81c784' },
  { key: 'vibration' as const, label: 'Vibration', unit: 'mm/s', color: '#5c6bc0' },
  { key: 'energy' as const, label: 'Energy Consumption', unit: 'kWh', color: '#ffb74d' },
] as const;

interface TrendChartProps {
  data: MetricHistory | null;
}

const formatTime = (value: Date) => `${value.getHours()}h`;

export const TrendChart = memo(function TrendChart({ data }: TrendChartProps) {
  if (!data) return null;

  const allTimestamps = new Set<string>();
  for (const series of SERIES_CONFIG) {
    data[series.key].forEach((p) => allTimestamps.add(p.timestamp));
  }
  const sortedTimestamps = Array.from(allTimestamps).sort();

  const xData = sortedTimestamps.map((ts) => new Date(ts));

  const series = SERIES_CONFIG.map(({ key, label, unit, color }) => {
    const valueMap = new Map(data[key].map((p) => [p.timestamp, p.value]));
    const yData = sortedTimestamps.map((ts) => valueMap.get(ts) ?? null);
    return {
      data: yData,
      label,
      valueFormatter: (value: number | null) =>
        value != null ? `${Number(value).toFixed(2)} ${unit}` : '—',
      showMark: false,
      color,
    };
  });

  return (
    <div className="trend-chart" role="img" aria-label="Real-time values trend">
      <LineChart
        xAxis={[
          {
            data: xData,
            scaleType: 'time',
            valueFormatter: (value: Date) => formatTime(value),
            tickLabelStyle: { fontSize: 11 },
            tickMinStep: 3600000,
            tickMaxStep: 3600000,
          },
        ]}
        yAxis={[
          {
            valueFormatter: (value: number | null) => (value != null ? String(value) : ''),
            tickLabelStyle: { fontSize: 11 },
          },
        ]}
        series={series}
        height={280}
        grid={{ vertical: true, horizontal: true }}
        sx={{
          '& .MuiChartsAxis-line': { stroke: '#dadce0' },
          '& .MuiChartsAxis-tick': { stroke: '#dadce0' },
          '& .MuiChartsAxis-tickLabel': { fill: '#5f6368' },
          '& .MuiChartsGrid-line': { stroke: '#dadce0', strokeDasharray: '3 3' },
          overflow: 'visible',
        }}
      />
    </div>
  );
});
