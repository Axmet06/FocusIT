import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import './DashboardLayout.css';

const roleLabels = {
  STUDENT: 'Студент Focus IT',
  MENTOR: 'Ментор Focus IT',
  CURATOR: 'Куратор Focus IT',
};

const DashboardLayout = ({ children }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const displayName = user?.name || 'Пользователь';
  const displayRole = roleLabels[user?.role] || 'Focus IT';
  const initials = displayName.charAt(0).toUpperCase();

  return (
    <div className="dash-wrapper">
      <div className="ambient-leak cyan"></div>
      <div className="ambient-leak violet"></div>

      {/* SIDEBAR */}
      <aside className="dash-sidebar">
        <div className="orbital-profile">
           <div className="globe-container">
             <div className="globe-ring-1"></div>
             <div className="globe-ring-2"></div>
             <div className="globe-center-logo">{initials}</div>
           </div>
           <div className="profile-name">{displayName}</div>
           <div className="profile-role">{displayRole}</div>
        </div>

        <nav className="sidebar-nav">
          <ul>
            <li className="active">
              <span>📊 ПАНЕЛЬ УПРАВЛЕНИЯ</span>
            </li>
            {(userRole === 'MENTOR' || userRole === 'CURATOR') && (
              <li>
                <a href="http://localhost:8000/api/docs/" target="_blank" rel="noreferrer" style={{textDecoration:'none', color:'inherit', display:'flex', alignItems:'center'}}>
                  <span>📖 API SWAGGER</span>
                </a>
              </li>
            )}
          </ul>
        </nav>

        <div style={{marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '12px'}}>
          {/* Theme Toggle */}
          <button className="btn-theme-toggle" onClick={toggleTheme}>
            {theme === 'astra' ? '☀️ Светлый' : '🌌 Astra Nova'}
          </button>
          {/* Logout */}
          <button className="btn-logout" onClick={handleLogout}>
            ОТКЛЮЧИТЬСЯ
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="dash-main">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
