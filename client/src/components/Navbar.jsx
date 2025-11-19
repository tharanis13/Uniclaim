import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const settingsRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsSettingsOpen(false);
  };

  const toggleTheme = () => {
    const newTheme = !isDarkTheme;
    setIsDarkTheme(newTheme);
    
    // Store theme preference in localStorage - ONLY for navbar
    localStorage.setItem('navbar-theme', newTheme ? 'dark' : 'light');
    setIsSettingsOpen(false);
  };

  // Initialize theme from localStorage or system preference - ONLY for navbar
  useEffect(() => {
    const savedTheme = localStorage.getItem('navbar-theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    const themeToApply = savedTheme === 'dark' || (!savedTheme && systemPrefersDark);
    setIsDarkTheme(themeToApply);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target)) {
        setIsSettingsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Define navbar styles based on theme - ONLY affects navbar
  const getNavbarStyles = () => {
    const isDark = isDarkTheme;
    
    return {
      navbar: {
        backgroundColor: isDark ? '#1a202c' : '#ffffff',
        padding: '0',
        color: isDark ? '#e2e8f0' : '#2d3748',
        width: '100%',
        boxShadow: '0 2px 20px rgba(0, 0, 0, 0.1)',
        borderBottom: `1px solid ${isDark ? '#4a5568' : '#e2e8f0'}`,
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        backdropFilter: 'blur(10px)',
        transition: 'all 0.3s ease',
      },
      container: {
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '0 2rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
        height: '70px',
      },
      logo: {
        display: 'flex',
        alignItems: 'center',
        textDecoration: 'none',
        fontSize: '1.8rem',
        fontWeight: '800',
        color: isDark ? '#e2e8f0' : '#2d3748',
        transition: 'all 0.2s ease',
      },
      logoText: {
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        backgroundClip: 'text',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        fontWeight: '800',
        letterSpacing: '-0.5px',
      },
      navLinks: {
        display: 'flex',
        alignItems: 'center',
        gap: '2rem',
      },
      userSection: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        fontSize: '1rem',
        fontWeight: '500',
      },
      welcome: {
        color: isDark ? '#a0aec0' : '#718096',
        fontWeight: '500',
      },
      userName: {
        color: isDark ? '#e2e8f0' : '#2d3748',
        fontWeight: '600',
      },
      notificationWrapper: {
        display: 'flex',
        alignItems: 'center',
      },
      navItems: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0 1.5rem',
        borderLeft: `1px solid ${isDark ? '#4a5568' : '#e2e8f0'}`,
        borderRight: `1px solid ${isDark ? '#4a5568' : '#e2e8f0'}`,
      },
      navLink: {
        color: isDark ? '#e2e8f0' : '#4a5568',
        textDecoration: 'none',
        padding: '0.75rem 1.25rem',
        borderRadius: '8px',
        fontSize: '1rem',
        fontWeight: '500',
        transition: 'all 0.2s ease',
        border: '1px solid transparent',
        backgroundColor: 'transparent',
      },
      authLinks: {
        display: 'flex',
        alignItems: 'center',
        gap: '1.25rem',
      },
      loginLink: {
        color: isDark ? '#e2e8f0' : '#4a5568',
        textDecoration: 'none',
        padding: '0.75rem 1.75rem',
        borderRadius: '8px',
        fontSize: '1rem',
        fontWeight: '500',
        transition: 'all 0.2s ease',
        border: `1px solid ${isDark ? '#4a5568' : '#e2e8f0'}`,
        backgroundColor: 'transparent',
      },
      registerLink: {
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        textDecoration: 'none',
        padding: '0.75rem 1.75rem',
        borderRadius: '8px',
        fontSize: '1rem',
        fontWeight: '600',
        transition: 'all 0.2s ease',
        boxShadow: '0 2px 10px rgba(102, 126, 234, 0.3)',
      },
      // Settings Dropdown Styles
      settingsContainer: {
        position: 'relative',
      },
      settingsButton: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        background: isDark ? '#2d3748' : '#f7fafc',
        color: isDark ? '#e2e8f0' : '#4a5568',
        border: `1px solid ${isDark ? '#4a5568' : '#e2e8f0'}`,
        padding: '0.75rem 1.25rem',
        borderRadius: '8px',
        fontSize: '1rem',
        fontWeight: '500',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
      },
      settingsIcon: {
        width: '18px',
        height: '18px',
        opacity: 0.8,
        stroke: isDark ? '#e2e8f0' : '#4a5568',
      },
      dropdownMenu: {
        position: 'absolute',
        top: '100%',
        right: 0,
        marginTop: '0.5rem',
        backgroundColor: isDark ? '#1a202c' : '#ffffff',
        border: `1px solid ${isDark ? '#4a5568' : '#e2e8f0'}`,
        borderRadius: '8px',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
        minWidth: '200px',
        zIndex: 1001,
        overflow: 'hidden',
      },
      dropdownItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        width: '100%',
        background: 'transparent',
        border: 'none',
        padding: '0.875rem 1.25rem',
        fontSize: '1rem',
        fontWeight: '500',
        color: isDark ? '#e2e8f0' : '#4a5568',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        textAlign: 'left',
      },
      dropdownIcon: {
        width: '18px',
        height: '18px',
        opacity: 0.8,
        stroke: isDark ? '#e2e8f0' : '#4a5568',
      },
    };
  };

  const styles = getNavbarStyles();

  return (
    <nav style={styles.navbar}>
      <div style={styles.container}>
        <Link to="/" style={styles.logo}>
          <span style={styles.logoText}>UniClaim</span>
        </Link>
        
        <div style={styles.navLinks}>
          {user ? (
            <>
              <div style={styles.userSection}>
                <span style={styles.welcome}>Welcome,</span>
                <span style={styles.userName}>{user.name}</span>
              </div>
              
              {/* Notification Bell */}
              <div style={styles.notificationWrapper}>
                <NotificationBell />
              </div>
              
              <div style={styles.navItems}>
                {user.role === 'admin' && (
                  <Link to="/admin" style={styles.navLink}>
                    Admin Dashboard
                  </Link>
                )}
                <Link to="/report-lost" style={styles.navLink}>
                  Report Lost
                </Link>
                <Link to="/report-found" style={styles.navLink}>
                  Report Found
                </Link>
                <Link to="/posts" style={styles.navLink}>
                  Browse Items
                </Link>
                <Link to="/my-posts" style={styles.navLink}>
                  My Posts
                </Link>
                <Link to="/my-claims" style={styles.navLink}>
                  My Claims
                </Link>
              </div>

              {/* Settings Dropdown */}
              <div style={styles.settingsContainer} ref={settingsRef}>
                <button 
                  onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                  style={styles.settingsButton}
                >
                  <svg style={styles.settingsIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Settings
                </button>

                {isSettingsOpen && (
                  <div style={styles.dropdownMenu}>
                    <button onClick={toggleTheme} style={styles.dropdownItem}>
                      <svg style={styles.dropdownIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                      </svg>
                      {isDarkTheme ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                    </button>
                    <button onClick={handleLogout} style={styles.dropdownItem}>
                      <svg style={styles.dropdownIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div style={styles.authLinks}>
              <Link to="/login" style={styles.loginLink}>
                Sign In
              </Link>
              <Link to="/register" style={styles.registerLink}>
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

// Add hover effects via CSS
const hoverStyles = `
  .nav-link:hover {
    background-color: #f7fafc;
    border-color: #667eea;
    color: #667eea;
  }
  
  .auth-link:hover {
    background-color: #f7fafc;
    transform: translateY(-1px);
  }
  
  .register-link:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  }
  
  .settings-button:hover {
    background-color: #f7fafc;
    border-color: #667eea;
    color: #667eea;
  }
  
  .dropdown-item:hover {
    background-color: #f7fafc;
    color: #667eea;
  }
  
  .logo:hover {
    transform: scale(1.02);
  }
`;

// Inject hover styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.type = 'text/css';
  styleSheet.innerText = hoverStyles;
  document.head.appendChild(styleSheet);
}

export default Navbar;