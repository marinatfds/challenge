import type { EquipmentStatus } from '../types';

interface StatusBadgeProps {
  status: EquipmentStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`status-badge status-${status.toLowerCase()}`}
      aria-label={`Status: ${status}`}
    >
      {status}
    </span>
  );
}
