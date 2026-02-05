import { memo } from 'react';

interface AlertIndicatorProps {
  high: number;
  medium: number;
  low: number;
}

function getIndicatorStatus(high: number, medium: number, low: number): 'critical' | 'warning' | 'normal' | 'undefined' {
  if (high > 0) return 'critical';
  if (medium > 0) return 'warning';
  if (low > 0) return 'normal'
  return 'undefined';
}

export const AlertIndicator = memo(function AlertIndicator({ high, medium, low }: AlertIndicatorProps) {
  const status = getIndicatorStatus(high, medium, low);
  const total = high + medium + low;
  const label = high > 0 ? 'Critical' : medium > 0 ? 'Warning' : 'Normal';

  return (
    <span className={`alert-indicator ${status}`} aria-label={`${label}: ${total} alerts`}>
      {label}
    </span>
  );
});
