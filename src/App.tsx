import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { Dashboard } from './pages/Dashboard';
import { EquipmentOverview } from './pages/EquipmentOverview';
import { EquipmentDetail } from './pages/EquipmentDetail';
import { AlertsPage } from './pages/AlertsPage';
import './App.css';

export function AppLayout() {
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <nav className="sidebar-nav">
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">📊</span>
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/equipment" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">⚙️</span>
            <span>Equipment Overview</span>
          </NavLink>
          <NavLink to="/alerts" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="nav-icon">🔔</span>
            <span>Alerts & Events</span>
          </NavLink>
        </nav>
      </aside>
      <div className="main-wrapper">
        <header className="app-header">
          <div className="header-logo">
            <div className="logo-icon">O</div>
            <span>OilSight</span>
          </div>
          <div className="header-user">
            <div className="user-avatar" />
            <div className="user-info">
              <span className="user-name">John Doe</span>
              <span className="user-role">Operation Engineer</span>
            </div>
          </div>
        </header>
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/equipment" element={<EquipmentOverview />} />
            <Route path="/equipment/:id" element={<EquipmentDetail />} />
            <Route path="/alerts" element={<AlertsPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}
