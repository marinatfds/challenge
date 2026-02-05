import { useParams, useNavigate } from 'react-router-dom';
import { TrendChart } from '../components/TrendChart';
import { AlertItem } from '../components/AlertItem';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useEquipmentDetail } from '../hooks/useEquipmentDetail';
import { useAlerts } from '../hooks/useAlerts';
import { formatDateTime } from '../utils/format';

type ValueStatus = 'Normal' | 'Abnormal' | 'Deviating';

function getValueStatus(value: number, min?: number, max?: number): ValueStatus {
  if (min == null || max == null) return 'Normal';
  const range = max - min;
  const mid = (min + max) / 2;
  if (value < min || value > max) return 'Abnormal';
  if (Math.abs(value - mid) > range * 0.3) return 'Deviating';
  return 'Normal';
}

export function EquipmentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { equipment, history, loading, error } = useEquipmentDetail(id);
  const { alerts, loading: alertsLoading } = useAlerts(id);

  if (loading && !equipment) {
    return (
      <div className="page">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !equipment) {
    return (
      <div className="page">
        <div className="error-state" role="alert">
          <h2>Equipment not found</h2>
          <p>{error ?? 'The requested equipment could not be loaded.'}</p>
          <button onClick={() => navigate('/equipment')}>Back to overview</button>
        </div>
      </div>
    );
  }

  const limits = equipment.limits;
  const metadata = equipment.metadata;
  const latestAlert = alerts[0];

  const tempStatus = getValueStatus(
    equipment.values.temperature,
    limits?.temperatureMin,
    limits?.temperatureMax
  );
  const pressureStatus = getValueStatus(
    equipment.values.pressure,
    limits?.pressureMin,
    limits?.pressureMax
  );
  const vibrationStatus = getValueStatus(
    equipment.values.vibration,
    0,
    limits?.vibrationMax
  );

  return (
    <div className="page detail-page">
      <h1 className="page-title">Equipment Detail</h1>

      <div className="detail-grid">
        <div className="detail-left">
          <section className="card values-panel">
              <h2 className="equipment-detail-name">{equipment.name}</h2>
              <div className="detail-meta-grid">
              <span>Equipment type: {metadata?.equipmentType ?? 'N/A'}</span>
              <span>Location: {metadata?.location ?? 'N/A'}</span>
              <span>Last updated timestamp: {formatDateTime(equipment.lastUpdate)}</span>
            </div>
          </section>
          <section className="card values-panel">
            <h2>Real-time values</h2>
            <div className="values-grid">
              <div className={`value-card ${tempStatus.toLowerCase()}`}>
                <div className="value-card-value">
                  {equipment.values.temperature.toFixed(0)}°
                </div>
                <div className="value-card-label">Temperature</div>
                <div className="value-card-status">{tempStatus}</div>
              </div>
              <div className={`value-card ${pressureStatus.toLowerCase()}`}>
                <div className="value-card-value">
                  {equipment.values.pressure.toFixed(0)} bar
                </div>
                <div className="value-card-label">Pressure</div>
                <div className="value-card-status">{pressureStatus}</div>
              </div>
              <div className={`value-card ${vibrationStatus.toLowerCase()}`}>
                <div className="value-card-value">
                  {equipment.values.vibration.toFixed(1)} mm/s
                </div>
                <div className="value-card-label">Vibration</div>
                <div className="value-card-status">{vibrationStatus}</div>
              </div>
              <div className="value-card normal">
                <div className="value-card-value">
                  {equipment.values.energy?.toFixed(1) ?? '0'} kW
                </div>
                <div className="value-card-label">Energy Consumption</div>
                <div className="value-card-status">Normal</div>
              </div>
            </div>
          </section>

          <section className="card trend-section">
            <div className="trend-section-header">
              <h2>Real-time values</h2>
              <span className="trend-section-date">
                Date: {equipment.lastUpdate ? new Date(equipment.lastUpdate).toLocaleDateString('de-DE') : '—'}
              </span>
            </div>
            <TrendChart data={history} />
          </section>
        </div>

        <div className="detail-right">
          <section className="card status-panel">
            <h2>Current Status</h2>
            <div className={`status-box ${equipment.status.toLowerCase()}`}>
              <span className="status-box-icon">⚠️</span>
              <span className="status-box-text">{equipment.status}</span>
            </div>
            {latestAlert && (
              <div className="alert-detail">
                <p><strong>Last Message:</strong> {latestAlert.message}</p>
                <p><strong>Last updated timestamp:</strong> {formatDateTime(latestAlert.timestamp)}</p>
                <p><strong>Recommended Action:</strong> {latestAlert.recommendedAction}</p>
              </div>
            )}
          </section>

          <section className="card severity-panel">
            <h2>Severity:</h2>
            <div className={`status-box ${latestAlert?.severity.toLowerCase() ?? 'low'}`}>
              <span className="status-box-icon">⚠️</span>
              <span className="status-box-text">{latestAlert?.severity ?? 'Low'}</span>
            </div>
          </section>

          <section className="card alerts-section">
            <h2>Alerts & Events</h2>
            {alertsLoading ? (
              <LoadingSpinner />
            ) : alerts.length === 0 ? (
              <p className="empty-alerts">No alerts for this equipment</p>
            ) : (
              <ul className="alerts-list">
                {alerts.map((alert) => (
                  <li key={alert.id}>
                    <AlertItem alert={alert} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
