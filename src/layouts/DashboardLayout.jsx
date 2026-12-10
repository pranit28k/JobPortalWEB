import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Briefcase, ExternalLink, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from '../components/NotificationBell';
import { getInitials } from '../utils/formatters';

export default function DashboardLayout({ title, roleLabel, navItems, children }) {
  const { profile, user, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const displayName = profile?.full_name || user?.email || 'User';

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="dashboard-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <Link to="/" className="sidebar-brand-link">
            <span className="brand-logo-mark" style={{ width: 32, height: 32 }}>
              <Briefcase size={16} />
            </span>
            <span>CareerConnect</span>
          </Link>
          <button
            type="button"
            className="sidebar-toggle-btn"
            style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-role-pill">{roleLabel}</div>

        <nav className="sidebar-nav" aria-label="Dashboard navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                {Icon && <Icon size={18} />}
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button type="button" className="sidebar-link" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="dashboard-topbar-left">
            <button
              type="button"
              className="sidebar-toggle-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>
            <h1 className="heading-card" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {title}
            </h1>
          </div>

          <div className="dashboard-topbar-right">
            <Link to="/jobs" className="btn btn-outline btn-sm">
              <ExternalLink size={14} /> Public Site
            </Link>
            <NotificationBell />
            <div className="dropdown-anchor">
              <button
                type="button"
                className="avatar-pill"
                onClick={() => setProfileMenuOpen((v) => !v)}
              >
                <span className="avatar-circle">
                  {profile?.avatar_url ? (
                    <img src={profile.avatar_url} alt={displayName} />
                  ) : (
                    getInitials(displayName)
                  )}
                </span>
                <span className="text-sm" style={{ fontWeight: 600 }}>
                  {displayName.split(' ')[0]}
                </span>
              </button>

              {profileMenuOpen && (
                <div className="dropdown-menu" style={{ width: 220 }}>
                  <div className="dropdown-header" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
                    <span style={{ fontWeight: 700 }}>{displayName}</span>
                    <span className="text-xs text-secondary" style={{ fontWeight: 400 }}>
                      {user?.email}
                    </span>
                  </div>
                  <div style={{ padding: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ width: '100%', justifyContent: 'flex-start', color: 'var(--color-danger)' }}
                      onClick={handleLogout}
                    >
                      <LogOut size={15} /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
