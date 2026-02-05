import { Outlet } from 'react-router-dom';

export function Layout() {
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <nav className="sidebar-nav">
          <a href="/" className="nav-link">
            <span className="nav-icon">📊</span>
            <span>Dashboard</span>
          </a>
          <a href="/equipment" className="nav-link">
            <span className="nav-icon">⚙️</span>
            <span>Equipment Overview</span>
          </a>
          <a href="/alerts" className="nav-link">
            <span className="nav-icon">🔔</span>
            <span>Alerts & Events</span>
          </a>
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
              <span className="user-name">Operator</span>
              <span className="user-role">Monitor</span>
            </div>
          </div>
        </header>
        <main className="app-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
