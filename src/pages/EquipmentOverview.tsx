import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEquipment } from '../hooks/useEquipment';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { StatusBadge } from '../components/StatusBadge';
import { AlertIndicator } from '../components/AlertIndicator';
import { formatDateShort } from '../utils/format';
import { STATUS_ORDER } from '../constants';

export function EquipmentOverview() {
  const navigate = useNavigate();
  const { equipment, loading, error } = useEquipment();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [sortBy, setSortBy] = useState<'name' | 'status' | 'id' | 'criticality' | 'lastUpdate'>('name');

  const filteredAndSorted = useMemo(() => {
    let list = equipment.filter((eq) => {
      const matchesSearch =
        eq.name.toLowerCase().includes(search.toLowerCase()) ||
        eq.id.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = !statusFilter || eq.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
    list = [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'id') return a.id.localeCompare(b.id);
      if (sortBy === 'status') return a.status.localeCompare(b.status);
      if (sortBy === 'criticality') return STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      if (sortBy === 'lastUpdate') return new Date(b.lastUpdate).getTime() - new Date(a.lastUpdate).getTime();
      return 0;
    });
    return list;
  }, [equipment, search, statusFilter, sortBy]);

  if (loading && equipment.length === 0) {
    return (
      <div className="page">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="error-state" role="alert">
          <h2>Error</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="page-title">Equipment Overview</h1>
      <div className="filters-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Equipment Name / ID"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search by equipment name or ID"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="">Status: All</option>
          <option value="Running">Running</option>
          <option value="Warning">Warning</option>
          <option value="Critical">Critical</option>
          <option value="Offline">Offline</option>
        </select>
        <button type="button" className="btn-filter" onClick={() => {}}>
          Filter
        </button>
        <button
          type="button"
          className="btn-reset"
          onClick={() => {
            setSearch('');
            setStatusFilter('');
          }}
        >
          Reset
        </button>
        <div className="sort-bar">
          <label htmlFor="sort">Sort by:</label>
          <select
            id="sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort equipment list"
          >
            <option value="name">Name</option>
            <option value="id">ID</option>
            <option value="status">Status</option>
            <option value="criticality">Criticality</option>
            <option value="lastUpdate">Last update</option>
          </select>
        </div>
      </div>
      <div className="table-wrapper">
        <table className="equipment-table">
          <thead>
            <tr>
              <th>Equipment Name / ID</th>
              <th>Last Update Timestamp</th>
              <th>Pressure</th>
              <th>Temperature</th>
              <th>Vibration</th>
              <th>Current status</th>
              <th>Alert Indicator</th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSorted.map((eq) => (
              <tr
                key={eq.id}
                onClick={() => navigate(`/equipment/${eq.id}`)}
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && navigate(`/equipment/${eq.id}`)}
              >
                <td>{eq.name} / {eq.id}</td>
                <td>{formatDateShort(eq.lastUpdate)}</td>
                <td>{eq.values.pressure.toFixed(1)} bar</td>
                <td>{eq.values.temperature.toFixed(0)} °C</td>
                <td>{eq.values.vibration.toFixed(1)} mm/s</td>
                <td><StatusBadge status={eq.status} /></td>
                <td>
                  <AlertIndicator
                    high={eq.alertCounts.high}
                    medium={eq.alertCounts.medium}
                    low={eq.alertCounts.low}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
