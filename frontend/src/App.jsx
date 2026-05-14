import { useState, useEffect } from 'react';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Submissions from './pages/Submissions';
import Records from './pages/Records';
import Auth from './pages/Auth';
import { ToastProvider } from './context/ToastContext';
import './index.css';

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { id: 'users', label: 'Users', icon: '👥' },
  { id: 'submissions', label: 'Inquiries', icon: '📬' },
  { id: 'records', label: 'Records', icon: '📁' },
];

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  users: 'User Management',
  submissions: 'Inquiry Management',
  records: 'Record Management',
};

function App() {
  const [page, setPage] = useState('dashboard');
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('auth_user');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('auth_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('auth_user');
  };

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard />;
      case 'users': return <Users />;
      case 'submissions': return <Submissions />;
      case 'records': return <Records />;
      default: return <Dashboard />;
    }
  };

  return (
    <ToastProvider>
      {!user ? (
        <Auth onLogin={handleLogin} />
      ) : (
        <div className="app-layout">
          {/* Sidebar */}
          <aside className="sidebar">
          <div className="sidebar-logo">
            <h1>VedhaAI</h1>
            <span>Business Management System</span>
          </div>
          <nav className="sidebar-nav">
            <div className="nav-section-label">Main Menu</div>
            {NAV.map(n => (
              <div
                key={n.id}
                className={`nav-item ${page === n.id ? 'active' : ''}`}
                onClick={() => setPage(n.id)}
              >
                <span className="icon">{n.icon}</span>
                {n.label}
              </div>
            ))}
          </nav>
          <div className="sidebar-footer">
            <div style={{ marginBottom: 4 }}>© 2026 VedhaAI Infotech</div>
            <div style={{ color: 'var(--accent)', fontSize: '0.68rem' }}>v1.0.0 – Production</div>
          </div>
        </aside>

        {/* Main */}
        <main className="main-content">
          <header className="topbar">
            <span className="topbar-title">{PAGE_TITLES[page]}</span>
            <div className="topbar-right">
              <button 
                onClick={toggleTheme} 
                className="btn-icon" 
                style={{ marginRight: '16px', fontSize: '1.2rem', padding: '6px' }}
                title="Toggle Theme"
              >
                {theme === 'dark' ? '☀️' : '🌙'}
              </button>
              <div className="badge-dot" />
              <div className="topbar-user">
                <div className="avatar">{user.name ? user.name.charAt(0).toUpperCase() : 'A'}</div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span>{user.name || 'Admin'}</span>
                  <span onClick={handleLogout} style={{ fontSize: '0.7rem', color: 'var(--danger)', cursor: 'pointer' }}>Logout</span>
                </div>
              </div>
            </div>
          </header>
          {renderPage()}
        </main>
      </div>
      )}
    </ToastProvider>
  );
}

export default App;
