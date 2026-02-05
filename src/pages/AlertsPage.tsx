import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAlerts } from '../hooks/useAlerts';
import { formatDateTime } from '../utils/format';

export function AlertsPage() {
  const navigate = useNavigate();
  const { alerts, loading } = useAlerts();
  const [severityFilter, setSeverityFilter] = useState<string>('');
  const [search, setSearch] = useState('');

  const filteredAlerts = useMemo(() => {
    let list = alerts;
    if (severityFilter) {
      list = list.filter((a) => a.severity === severityFilter);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (a) =>
          a.message.toLowerCase().includes(q) ||
          (a.equipmentName?.toLowerCase().includes(q))
      );
    }
    return list;
  }, [alerts, severityFilter, search]);

  const summary = useMemo(() => {
    const critical = alerts.filter((a) => a.severity === 'High').length;
    const warning = alerts.filter((a) => a.severity === 'Medium').length;
    const low = alerts.filter((a) => a.severity === 'Low').length;
    return { critical, warning, low };
  }, [alerts]);

  return (
    <div className="page">
      <h1 className="page-title">Alerts & Events</h1>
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
          <span className="summary-icon">⚙️</span>
          <span className="summary-count">{summary.low}</span>
          <span className="summary-label">Low</span>
        </div>
      </div>
      <div className="filters-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Search alerts..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
        >
          <option value="">All severities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>
      <div className="table-wrapper">
        <table className="alerts-table">
          <thead>
            <tr>
              <th>Severity</th>
              <th>Equipment</th>
              <th>Message</th>
              <th>Time</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5}>Loading...</td></tr>
            ) : filteredAlerts.length === 0 ? (
              <tr><td colSpan={5}>No alerts found</td></tr>
            ) : (
              filteredAlerts.map((alert) => (
                <tr
                  key={alert.id}
                  onClick={() => alert.equipmentId && navigate(`/equipment/${alert.equipmentId}`)}
                >
                  <td><span className={`alert-indicator ${alert.severity.toLowerCase()}`}>{alert.severity}</span></td>
                  <td>{alert.equipmentName}</td>
                  <td>{alert.message}</td>
                  <td>{formatDateTime(alert.timestamp)}</td>
                  <td>{alert.recommendedAction}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
