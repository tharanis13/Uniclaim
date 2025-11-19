import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notificationService } from '../services/notificationService';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadNotifications();
    }
  }, [user]);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const notificationsData = await notificationService.getNotifications();
      setNotifications(notificationsData);
    } catch (error) {
      console.error('Failed to load notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationService.markAsRead(notificationId);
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
      setNotifications(prev => prev.map(notif => ({ ...notif, read: true })));
      alert('All notifications marked as read!');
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

  const getNotificationColor = (type) => {
    switch (type) {
      case 'success': return '#27ae60';
      case 'warning': return '#f39c12';
      case 'error': return '#e74c3c';
      default: return '#3498db';
    }
  };

  if (!user) {
    return (
      <div style={styles.container}>
        <div style={styles.loginPrompt}>
          <h3>Please Login</h3>
          <p>You need to be logged in to view notifications.</p>
          <Link to="/login" style={styles.loginLink}>Login Here</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <Link to="/" style={styles.backLink}>← Back to Home</Link>
        <h1>My Notifications</h1>
        <p>Stay updated with your claim activities and messages</p>
        
        {notifications.length > 0 && (
          <button 
            onClick={handleMarkAllAsRead}
            style={styles.markAllButton}
          >
            Mark All as Read
          </button>
        )}
      </div>

      {loading ? (
        <div style={styles.loading}>Loading notifications...</div>
      ) : (
        <div style={styles.notificationsContainer}>
          {notifications.length === 0 ? (
            <div style={styles.empty}>
              <h3>No Notifications Yet</h3>
              <p>You'll see notifications here when you have new claims, messages, or updates.</p>
              <div style={styles.suggestions}>
                <Link to="/report-lost" style={styles.suggestionLink}>Report a Lost Item</Link>
                <Link to="/posts" style={styles.suggestionLink}>Browse Found Items</Link>
              </div>
            </div>
          ) : (
            <div style={styles.notificationsList}>
              {notifications.map(notification => (
                <div
                  key={notification._id}
                  style={{
                    ...styles.notificationCard,
                    ...(!notification.read ? styles.unread : {})
                  }}
                  onClick={() => handleMarkAsRead(notification._id)}
                >
                  <div style={styles.notificationHeader}>
                    <div style={styles.notificationIcon}>
                      <span style={{
                        ...styles.iconCircle,
                        backgroundColor: getNotificationColor(notification.type)
                      }}>
                        {getNotificationIcon(notification.type)}
                      </span>
                    </div>
                    <div style={styles.notificationInfo}>
                      <h3 style={styles.notificationTitle}>
                        {notification.title}
                      </h3>
                      <span style={styles.notificationTime}>
                        {new Date(notification.createdAt).toLocaleString()}
                      </span>
                    </div>
                    {!notification.read && (
                      <span style={styles.unreadBadge}>NEW</span>
                    )}
                  </div>
                  
                  <div style={styles.notificationMessage}>
                    {notification.message}
                  </div>

                  {notification.link && (
                    <Link 
                      to={notification.link} 
                      style={styles.actionLink}
                    >
                      View Details →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '2rem 1rem',
    minHeight: '80vh',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
    position: 'relative',
  },
  backLink: {
    position: 'absolute',
    left: '0',
    top: '0',
    color: '#3498db',
    textDecoration: 'none',
    fontWeight: 'bold',
  },
  markAllButton: {
    position: 'absolute',
    right: '0',
    top: '0',
    padding: '0.5rem 1rem',
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  loginPrompt: {
    textAlign: 'center',
    padding: '3rem',
    backgroundColor: 'white',
    border: '1px solid #ddd',
    borderRadius: '8px',
    maxWidth: '400px',
    margin: '0 auto',
  },
  loginLink: {
    display: 'inline-block',
    marginTop: '1rem',
    padding: '0.75rem 1.5rem',
    backgroundColor: '#3498db',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '4px',
  },
  notificationsContainer: {
    backgroundColor: 'white',
    border: '1px solid #ddd',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  notificationsList: {
    display: 'flex',
    flexDirection: 'column',
  },
  notificationCard: {
    padding: '1.5rem',
    borderBottom: '1px solid #eee',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  notificationCardHover: {
    backgroundColor: '#f8f9fa',
  },
  unread: {
    backgroundColor: '#f0f7ff',
    borderLeft: '4px solid #3498db',
  },
  notificationHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '1rem',
    marginBottom: '0.75rem',
  },
  notificationIcon: {
    flexShrink: 0,
  },
  iconCircle: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    color: 'white',
    fontSize: '1rem',
  },
  notificationInfo: {
    flex: 1,
  },
  notificationTitle: {
    margin: '0 0 0.25rem 0',
    color: '#2c3e50',
    fontSize: '1.1rem',
  },
  notificationTime: {
    fontSize: '0.8rem',
    color: '#7f8c8d',
  },
  unreadBadge: {
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '0.25rem 0.5rem',
    borderRadius: '12px',
    fontSize: '0.7rem',
    fontWeight: 'bold',
  },
  notificationMessage: {
    color: '#34495e',
    lineHeight: '1.5',
    marginBottom: '1rem',
  },
  actionLink: {
    color: '#3498db',
    textDecoration: 'none',
    fontWeight: 'bold',
    fontSize: '0.9rem',
  },
  loading: {
    textAlign: 'center',
    padding: '3rem',
    fontSize: '1.1rem',
    color: '#666',
  },
  empty: {
    textAlign: 'center',
    padding: '4rem 2rem',
    color: '#666',
  },
  suggestions: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    marginTop: '1.5rem',
    flexWrap: 'wrap',
  },
  suggestionLink: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#3498db',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '4px',
    fontSize: '0.9rem',
  }
};

export default Notifications;