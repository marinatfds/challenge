import type { Alert } from '../types';
import { formatDateTime } from '../utils/format';

interface AlertItemProps {
  alert: Alert;
}

export function AlertItem({ alert }: AlertItemProps) {
  return (
    <article className={`alert-item severity-${alert.severity.toLowerCase()}`}>
      <div className="alert-item-header">
        <span className="alert-severity">{alert.severity}</span>
        <time dateTime={alert.timestamp}>{formatDateTime(alert.timestamp)}</time>
      </div>
      <p className="alert-message">{alert.message}</p>
      <p className="alert-action">{alert.recommendedAction}</p>
      {alert.equipmentName && (
        <span className="alert-equipment">{alert.equipmentName}</span>
      )}
    </article>
  );
}
