import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

export default function Navbar({ onPlanNewTrip }) {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handlePlanClick = () => {
    if (onPlanNewTrip) {
      onPlanNewTrip();
    } else {
      navigate('/trips/new');
    }
  };

  const isActive = (path) => {
    if (path === '/dashboard') return location.pathname === '/dashboard';
    if (path === '/') return location.pathname === '/' || location.pathname === '/home';
    return location.pathname.startsWith(path);
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        {/* Brand */}
        <Link to={isAuthenticated ? "/dashboard" : "/"} style={styles.brand}>
          <span style={styles.brandIcon}>✈️</span>
          <span style={styles.brandText}>GlobeTrotter</span>
        </Link>

        {/* Navigation Links for Authenticated Users */}
        {isAuthenticated ? (
          <div style={styles.navLinks}>
            <Link
              to="/dashboard"
              style={{
                ...styles.link,
                ...(isActive('/dashboard') ? styles.activeLink : {}),
              }}
            >
              Dashboard
            </Link>
            <Link
              to="/trips"
              style={{
                ...styles.link,
                ...(isActive('/trips') ? styles.activeLink : {}),
              }}
            >
              My Trips
            </Link>
            <Link
              to="/discover"
              style={{
                ...styles.link,
                ...(isActive('/discover') ? styles.activeLink : {}),
              }}
            >
              Discover
            </Link>
            <Link
              to="/calendar"
              style={{
                ...styles.link,
                ...(isActive('/calendar') ? styles.activeLink : {}),
              }}
            >
              📅 Calendar
            </Link>
            <Link
              to="/profile"
              style={{
                ...styles.link,
                ...(isActive('/profile') || isActive('/settings') ? styles.activeLink : {}),
              }}
            >
              Profile
            </Link>
          </div>
        ) : (
          /* Navigation Links for Visitors / Public Viewers */
          <div style={styles.navLinks}>
            <Link
              to="/"
              style={{
                ...styles.link,
                ...(isActive('/') ? styles.activeLink : {}),
              }}
            >
              Home
            </Link>
            <Link
              to="/discover"
              style={{
                ...styles.link,
                ...(isActive('/discover') ? styles.activeLink : {}),
              }}
            >
              🌍 Explore Cities
            </Link>
            <Link
              to="/discover/activities"
              style={{
                ...styles.link,
                ...(isActive('/discover/activities') ? styles.activeLink : {}),
              }}
            >
              🎯 Activities
            </Link>
          </div>
        )}

        {/* Actions & User profile */}
        <div style={styles.actions}>
          {isAuthenticated ? (
            <>
              <button
                id="navbar-plan-trip-btn"
                onClick={handlePlanClick}
                style={styles.planButton}
              >
                + Plan New Trip
              </button>

              <div style={styles.userMenu}>
                <Link to="/profile" id="navbar-profile-link" style={styles.userMenuLink}>
                  <div style={styles.avatar}>
                    {user?.avatar_url ? (
                      <img
                        src={user.avatar_url}
                        alt={user?.full_name || user?.first_name || 'User'}
                        onError={(e) => { e.target.style.display = 'none'; }}
                        style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                      />
                    ) : null}
                    {!user?.avatar_url && (
                      user?.first_name
                        ? user.first_name[0].toUpperCase()
                        : (user?.full_name ? user.full_name[0].toUpperCase() : (user?.username?.[0]?.toUpperCase() || 'U'))
                    )}
                  </div>
                  <div style={styles.userMeta}>
                    <span style={styles.userName}>
                      {user?.full_name || (user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : user?.username || 'Explorer')}
                    </span>
                  </div>
                </Link>
                <button
                  id="navbar-logout-btn"
                  onClick={handleLogout}
                  style={styles.logoutBtn}
                  title="Sign out of account"
                >
                  Log Out
                </button>
              </div>
            </>
          ) : (
            <div style={styles.authButtons}>
              <Link to="/login" style={styles.loginLink} id="navbar-login-btn">
                Sign In
              </Link>
              <Link to="/signup" style={styles.signupButton} id="navbar-signup-btn">
                Get Started Free
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    position: 'sticky',
    top: 0,
    zIndex: 50,
    boxShadow: '0 4px 12px rgba(15, 44, 89, 0.15)',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  container: {
    maxWidth: '1240px',
    margin: '0 auto',
    padding: '0.85rem 1.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  brand: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    textDecoration: 'none',
    color: '#FFFFFF',
    flexShrink: 0,
  },
  brandIcon: {
    fontSize: '1.4rem',
  },
  brandText: {
    fontSize: '1.25rem',
    fontWeight: 700,
    letterSpacing: '-0.02em',
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flexWrap: 'wrap',
  },
  link: {
    color: '#D1D5DB',
    textDecoration: 'none',
    fontSize: '0.9rem',
    fontWeight: 600,
    padding: '0.4rem 0.75rem',
    borderRadius: '6px',
    transition: 'all 0.2s',
    whiteSpace: 'nowrap',
  },
  activeLink: {
    color: '#FFFFFF',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    fontWeight: 700,
  },
  actions: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  planButton: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.5rem 1.1rem',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
    boxShadow: '0 2px 6px rgba(0, 168, 150, 0.3)',
    transition: 'background-color 0.2s, transform 0.1s',
  },
  userMenu: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  userMenuLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    textDecoration: 'none',
    color: '#FFFFFF',
    cursor: 'pointer',
  },
  avatar: {
    width: '34px',
    height: '34px',
    borderRadius: '50%',
    backgroundColor: '#F86F03',
    color: '#FFFFFF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '0.9rem',
  },
  userMeta: {
    display: 'flex',
    flexDirection: 'column',
  },
  userName: {
    fontSize: '0.875rem',
    fontWeight: 600,
    color: '#FFFFFF',
  },
  logoutBtn: {
    backgroundColor: 'transparent',
    color: '#E5E7EB',
    border: '1px solid rgba(255, 255, 255, 0.25)',
    borderRadius: '6px',
    padding: '0.35rem 0.75rem',
    fontSize: '0.8rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  authButtons: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  loginLink: {
    color: '#FFFFFF',
    textDecoration: 'none',
    fontSize: '0.9rem',
    fontWeight: 600,
  },
  signupButton: {
    backgroundColor: '#F86F03',
    color: '#FFFFFF',
    padding: '0.45rem 1rem',
    borderRadius: '6px',
    textDecoration: 'none',
    fontSize: '0.9rem',
    fontWeight: 600,
  },
};
