import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { notificationService } from '../services/notificationService';
import { useAuth } from '../context/AuthContext';

const NotificationBell = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const { user } = useAuth();
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (user) {
      loadNotifications();
      // Poll for new notifications every 30 seconds
      const interval = setInterval(loadNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadNotifications = async () => {
    try {
      const [notificationsData, countData] = await Promise.all([
        notificationService.getNotifications(),
        notificationService.getUnreadCount()
      ]);
      setNotifications(notificationsData);
      setUnreadCount(countData.count);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationService.markAsRead(notificationId);
      setUnreadCount(prev => Math.max(0, prev - 1));
      setNotifications(prev => 
        prev.map(notif => 
          notif._id === notificationId ? { ...notif, read: true } : notif
        )
      );
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setUnreadCount(0);
      setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      default: return 'ℹ️';
    }
  };

  if (!user) return null;

  return (
    <div style={styles.container} ref={dropdownRef}>
      <button 
        onClick={() => setShowDropdown(!showDropdown)}
        style={styles.bellButton}
      >
        🔔
        {unreadCount > 0 && (
          <span style={styles.badge}>{unreadCount > 9 ? '9+' : unreadCount}</span>
        )}
      </button>

      {showDropdown && (
        <div style={styles.dropdown}>
          <div style={styles.dropdownHeader}>
            <h4 style={styles.dropdownTitle}>Notifications</h4>
            {unreadCount > 0 && (
              <button 
                onClick={handleMarkAllAsRead}
                style={styles.markAllButton}
              >
                Mark all as read
              </button>
            )}
          </div>

          <div style={styles.notificationsList}>
            {notifications.length === 0 ? (
              <div style={styles.empty}>No notifications</div>
            ) : (
              notifications.slice(0, 10).map(notification => (
                <div
                  key={notification._id}
                  style={{
                    ...styles.notificationItem,
                    ...(!notification.read ? styles.unread : {})
                  }}
                  onClick={() => handleMarkAsRead(notification._id)}
                >
                  <div style={styles.notificationIcon}>
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div style={styles.notificationContent}>
                    <div style={styles.notificationTitle}>
                      {notification.title}
                    </div>
                    <div style={styles.notificationMessage}>
                      {notification.message}
                    </div>
                    <div style={styles.notificationTime}>
                      {new Date(notification.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <Link 
              to="/notifications" 
              style={styles.viewAllLink}
              onClick={() => setShowDropdown(false)}
            >
              View all notifications
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    position: 'relative',
    display: 'inline-block',
  },
  bellButton: {
    background: 'none',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    position: 'relative',
    padding: '0.5rem',
    color: 'white', // 👈 ADDED - makes bell icon visible in navbar
  },
  badge: {
    position: 'absolute',
    top: '0',
    right: '0',
    backgroundColor: '#e74c3c',
    color: 'white',
    borderRadius: '50%',
    padding: '0.2rem 0.4rem',
    fontSize: '0.7rem',
    minWidth: '1.2rem',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    right: '0',
    backgroundColor: 'white',
    border: '1px solid #ddd',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    width: '350px',
    maxHeight: '400px',
    zIndex: 1000,
  },
  dropdownHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem',
    borderBottom: '1px solid #eee',
  },
  dropdownTitle: {
    color: '#333', // 👈 ADDED - makes "Notifications" header visible
    margin: 0,
    fontSize: '1.1rem',
  },
  markAllButton: {
    background: 'none',
    border: 'none',
    color: '#3498db',
    cursor: 'pointer',
    fontSize: '0.8rem',
    fontWeight: 'bold',
  },
  notificationsList: {
    maxHeight: '300px',
    overflowY: 'auto',
  },
  notificationItem: {
    display: 'flex',
    padding: '0.75rem',
    borderBottom: '1px solid #f0f0f0',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  notificationItemHover: {
    backgroundColor: '#f8f9fa',
  },
  unread: {
    backgroundColor: '#f0f7ff',
    fontWeight: 'bold',
  },
  notificationIcon: {
    marginRight: '0.75rem',
    fontSize: '1.2rem',
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontWeight: 'bold',
    marginBottom: '0.25rem',
    color: '#333', // 👈 ADDED - makes notification titles visible
    fontSize: '0.9rem',
  },
  notificationMessage: {
    fontSize: '0.9rem',
    color: '#666', // 👈 FIXED - already visible
    marginBottom: '0.25rem',
    lineHeight: '1.4',
  },
  notificationTime: {
    fontSize: '0.7rem',
    color: '#999',
  },
  empty: {
    padding: '2rem',
    textAlign: 'center',
    color: '#666',
    fontSize: '0.9rem',
  },
  viewAllLink: {
    display: 'block',
    padding: '0.75rem',
    textAlign: 'center',
    backgroundColor: '#f8f9fa',
    color: '#3498db',
    textDecoration: 'none',
    borderTop: '1px solid #eee',
    fontSize: '0.9rem',
    fontWeight: 'bold',
  }
};

export default NotificationBell;