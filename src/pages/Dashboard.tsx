import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useEquipment } from '../hooks/useEquipment';
import { useAlerts } from '../hooks/useAlerts';
import { STATUS_ORDER } from '../constants';
import { formatDateTime } from '../utils/format';
import { Gauge, gaugeClasses } from '@mui/x-charts';
import { HealthStatusBarChart } from '../components/HealthStatusBarChart';

export function Dashboard() {
  const { equipment } = useEquipment();
  const { alerts } = useAlerts();

  const healthData = useMemo(() => {
    return [...equipment]
      .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status])
      .map((eq) => ({
        id: eq.id,
        name: eq.name,
        status: eq.status,
        value: eq.alertCounts.high + eq.alertCounts.medium + eq.alertCounts.low || 1,
      }));
  }, [equipment]);

  const summary = useMemo(() => {
    const critical = equipment.filter((e) => e.status === 'Critical').length;
    const warning = equipment.filter((e) => e.status === 'Warning').length;
    const operative = equipment.filter((e) => e.status === 'Running').length;
    return { critical, warning, operative };
  }, [equipment]);

  const recentAlerts = alerts.slice(0, 5);

  const getAlertIcon = (severity: string) => {
    switch (severity) {
      case 'High': return '⚠️';
      case 'Medium': return '❗';
      default: return '⚙️';
    }
  };

  return (
    <div className="page dashboard-page">
      <h1 className="page-title">Dashboard</h1>

      <div className="dashboard-grid">
        <div className="dashboard-left">
          <section className="card global-status">
            <h2>Global Status</h2>
            <div className="gauges">
              <div className="gauge">
                <Gauge width={150} height={100} value={78} startAngle={-90} endAngle={90}
                  sx={() => ({
                    [`& .${gaugeClasses.valueText}`]: { fontSize: 30 },
                    [`& .${gaugeClasses.valueArc}`]: { fill: '#34a853' },
                  })}
                />
                <div className="gauge-label">Performance</div>
              </div>
              <div className="gauge">
                <Gauge width={150} height={100} value={82} startAngle={-90} endAngle={90}
                  sx={() => ({
                    [`& .${gaugeClasses.valueText}`]: { fontSize: 30 },
                    [`& .${gaugeClasses.valueArc}`]: { fill: '#f9ab00' },
                  })}
                />
                <div className="gauge-label">Quality</div>
              </div>
              <div className="gauge">
                <Gauge width={150} height={100} value={86} startAngle={-90} endAngle={90}
                  sx={() => ({
                    [`& .${gaugeClasses.valueText}`]: { fontSize: 30, color: '#ea4335' },
                    [`& .${gaugeClasses.valueArc}`]: { fill: '#ea4335' },
                  })}
                />
                <div className="gauge-label">Availability</div>
              </div>
            </div>
          </section>

          <section className="card health-status">
            <h2>Overall Health Status</h2>
            <HealthStatusBarChart data={healthData} />
          </section>
        </div>

        <div className="dashboard-right">
          <section className="card">
            <div className="section-header">
              <h2 className="section-title">Alerts & Events</h2>
              <Link to="/alerts" className="alerts-link">Go to Alerts & Events</Link>
            </div>
            <div className="alert-summary-cards">
              <div className="summary-card critical">
                <span className="summary-icon">⚠️</span>
                <span className="summary-count">{summary.critical}</span>
                <span className="summary-label">Critical</span>
              </div>
              <div className="summary-card warning">
                <span className="summary-icon">❗</span>
                <span className="summary-count">{summary.warning}</span>
                <span className="summary-label">Warning</span>
              </div>
              <div className="summary-card operative">
                <span className="summary-icon">✓</span>
                <span className="summary-count">{summary.operative}</span>
                <span className="summary-label">Operative</span>
              </div>
            </div>
            <div className="recent-alerts">
              {recentAlerts.map((alert) => (
                <div key={alert.id} className="recent-alert-item">
                  <span className="recent-alert-icon">{getAlertIcon(alert.severity)}</span>
                  <div className="recent-alert-content">
                    <span className="recent-alert-equipment">{alert.equipmentName}</span>
                    <span className="recent-alert-message">{alert.message}</span>
                    <span className="recent-alert-time">{formatDateTime(alert.timestamp)}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
