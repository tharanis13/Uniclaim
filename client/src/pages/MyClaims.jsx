import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { claimService } from '../services/claimService';

const MyClaims = () => {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadClaims();
    }
  }, [user]);

  const loadClaims = async () => {
    try {
      setLoading(true);
      const data = await claimService.getMyClaims();
      setClaims(data);
    } catch (error) {
      console.error('Failed to load claims:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredClaims = claims.filter(claim => {
    if (activeFilter === 'all') return true;
    return claim.status === activeFilter;
  });

  const getStats = () => {
    const total = claims.length;
    const pending = claims.filter(c => c.status === 'pending').length;
    const verified = claims.filter(c => c.status === 'verified').length;
    const rejected = claims.filter(c => c.status === 'rejected').length;
    
    return { total, pending, verified, rejected };
  };

  const stats = getStats();

  const getStatusColor = (status) => {
    switch (status) {
      case 'verified': return '#10b981';
      case 'rejected': return '#ef4444';
      case 'pending': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'verified': return '✅';
      case 'rejected': return '❌';
      case 'pending': return '⏳';
      default: return '❓';
    }
  };

  const getRoleInClaim = (claim, userId) => {
    if (claim.finder?._id === userId) return 'Finder';
    if (claim.owner?._id === userId) return 'Owner';
    return 'Unknown';
  };

  const getRoleIcon = (role) => {
    return role === 'Finder' ? '🔍' : '👤';
  };

  if (!user) {
    return (
      <div style={styles.container}>
        <div style={styles.loginCard}>
          <div style={styles.loginIcon}>🔐</div>
          <h2>Access Required</h2>
          <p>Please login to view your claims</p>
          <Link to="/login" style={styles.loginButton}>
            Login to Continue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header Section */}
      <div style={styles.heroSection}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>My Claims</h1>
          <p style={styles.heroSubtitle}>Track your item claims and reunification progress</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>📋</div>
          <div style={styles.statNumber}>{stats.total}</div>
          <div style={styles.statLabel}>Total Claims</div>
        </div>
        <div style={{...styles.statCard, borderLeft: '4px solid #f59e0b'}}>
          <div style={styles.statIcon}>⏳</div>
          <div style={styles.statNumber}>{stats.pending}</div>
          <div style={styles.statLabel}>Pending</div>
        </div>
        <div style={{...styles.statCard, borderLeft: '4px solid #10b981'}}>
          <div style={styles.statIcon}>✅</div>
          <div style={styles.statNumber}>{stats.verified}</div>
          <div style={styles.statLabel}>Verified</div>
        </div>
        <div style={{...styles.statCard, borderLeft: '4px solid #ef4444'}}>
          <div style={styles.statIcon}>❌</div>
          <div style={styles.statNumber}>{stats.rejected}</div>
          <div style={styles.statLabel}>Rejected</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={styles.filterTabs}>
        <button
          style={{
            ...styles.tab,
            ...(activeFilter === 'all' ? styles.activeTab : {})
          }}
          onClick={() => setActiveFilter('all')}
        >
          All Claims
        </button>
        <button
          style={{
            ...styles.tab,
            ...(activeFilter === 'pending' ? styles.activeTab : {})
          }}
          onClick={() => setActiveFilter('pending')}
        >
          ⏳ Pending
        </button>
        <button
          style={{
            ...styles.tab,
            ...(activeFilter === 'verified' ? styles.activeTab : {})
          }}
          onClick={() => setActiveFilter('verified')}
        >
          ✅ Verified
        </button>
        <button
          style={{
            ...styles.tab,
            ...(activeFilter === 'rejected' ? styles.activeTab : {})
          }}
          onClick={() => setActiveFilter('rejected')}
        >
          ❌ Rejected
        </button>
      </div>

      {/* Claims Content */}
      {loading ? (
        <div style={styles.loadingContainer}>
          <div style={styles.loadingSpinner}></div>
          <p>Loading your claims...</p>
        </div>
      ) : (
        <div style={styles.content}>
          {filteredClaims.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>
                {activeFilter === 'all' ? '📭' : 
                 activeFilter === 'pending' ? '⏳' :
                 activeFilter === 'verified' ? '✅' : '❌'}
              </div>
              <h3>
                {activeFilter === 'all' ? 'No claims yet' :
                 activeFilter === 'pending' ? 'No pending claims' :
                 activeFilter === 'verified' ? 'No verified claims' : 'No rejected claims'}
              </h3>
              <p>
                {activeFilter === 'all' 
                  ? "You haven't made any claims yet. Start by browsing lost items or check your reported items for claims!"
                  : `No ${activeFilter} claims found in your history.`}
              </p>
              <div style={styles.emptyActions}>
                <Link to="/posts" style={styles.emptyButton}>
                  🔍 Browse Lost Items
                </Link>
                <Link to="/my-posts" style={styles.emptyButtonSecondary}>
                  📋 My Posts
                </Link>
              </div>
            </div>
          ) : (
            <div style={styles.claimsGrid}>
              {filteredClaims.map(claim => (
                <div key={claim._id} style={styles.claimCard}>
                  {/* Card Header */}
                  <div style={styles.cardHeader}>
                    <div style={styles.statusSection}>
                      <span 
                        style={{
                          ...styles.statusBadge,
                          backgroundColor: getStatusColor(claim.status)
                        }}
                      >
                        {getStatusIcon(claim.status)} {claim.status.toUpperCase()}
                      </span>
                      <span style={styles.roleBadge}>
                        {getRoleIcon(getRoleInClaim(claim, user._id))} {getRoleInClaim(claim, user._id)}
                      </span>
                    </div>
                    <span style={styles.claimDate}>
                      {new Date(claim.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Card Content */}
                  <h3 style={styles.itemTitle}>{claim.post?.title}</h3>
                  <p style={styles.itemDescription}>{claim.post?.description}</p>

                  {/* Card Details */}
                  <div style={styles.cardDetails}>
                    <div style={styles.detailItem}>
                      <span style={styles.detailIcon}>📁</span>
                      <span>{claim.post?.category}</span>
                    </div>
                    <div style={styles.detailItem}>
                      <span style={styles.detailIcon}>📍</span>
                      <span>{claim.post?.location}</span>
                    </div>
                    <div style={styles.detailItem}>
                      <span style={styles.detailIcon}>🎯</span>
                      <span>{claim.post?.postType?.toUpperCase()}</span>
                    </div>
                  </div>

                  {/* User Information */}
                  <div style={styles.userSection}>
                    {claim.finder && getRoleInClaim(claim, user._id) === 'Owner' && (
                      <div style={styles.userInfo}>
                        <span style={styles.userLabel}>Found by:</span>
                        <span style={styles.userName}>{claim.finder.name}</span>
                        <span style={styles.userEmail}>({claim.finder.email})</span>
                      </div>
                    )}
                    {claim.owner && getRoleInClaim(claim, user._id) === 'Finder' && (
                      <div style={styles.userInfo}>
                        <span style={styles.userLabel}>Owned by:</span>
                        <span style={styles.userName}>{claim.owner.name}</span>
                        <span style={styles.userEmail}>({claim.owner.email})</span>
                      </div>
                    )}
                  </div>

                  {/* Status Messages */}
                  <div style={styles.statusMessages}>
                    {claim.status === 'pending' && (
                      <div style={styles.pendingMessage}>
                        <div style={styles.messageIcon}>⏳</div>
                        <div style={styles.messageContent}>
                          <strong>Under Review</strong>
                          <p>Your claim is being verified by admin. You'll be notified when processed.</p>
                        </div>
                      </div>
                    )}

                    {claim.status === 'verified' && claim.chatEnabled && (
                      <div style={styles.successMessage}>
                        <div style={styles.messageIcon}>✅</div>
                        <div style={styles.messageContent}>
                          <strong>Claim Verified!</strong>
                          <p>You can now contact the {getRoleInClaim(claim, user._id) === 'Finder' ? 'owner' : 'finder'}.</p>
                        </div>
                      </div>
                    )}

                    {claim.status === 'rejected' && (
                      <div style={styles.errorMessage}>
                        <div style={styles.messageIcon}>❌</div>
                        <div style={styles.messageContent}>
                          <strong>Claim Rejected</strong>
                          <p>The admin determined this wasn't a valid match.</p>
                        </div>
                      </div>
                    )}

                    {claim.adminRequestedMoreInfo && claim.status === 'pending' && (
                      <div style={styles.infoMessage}>
                        <div style={styles.messageIcon}>ℹ️</div>
                        <div style={styles.messageContent}>
                          <strong>More Info Needed</strong>
                          <p>Admin has requested additional verification details.</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div style={styles.actionButtons}>
                    <Link 
                      to={`/posts/${claim.post?._id}`}
                      style={styles.viewButton}
                    >
                      👁️ View Post
                    </Link>
                    
                    {claim.status === 'verified' && claim.chatEnabled && (
                      <Link 
                        to={`/chat/${claim._id}`}
                        style={styles.chatButton}
                      >
                        💬 Open Chat
                      </Link>
                    )}
                  </div>

                  {/* Timeline */}
                  <div style={styles.timeline}>
                    <div style={styles.timelineItem}>
                      <div style={styles.timelineDot}></div>
                      <div style={styles.timelineContent}>
                        <strong>Claim Submitted</strong>
                        <span>{new Date(claim.createdAt).toLocaleString()}</span>
                      </div>
                    </div>

                    {claim.verifiedAt && (
                      <div style={styles.timelineItem}>
                        <div style={styles.timelineDot}></div>
                        <div style={styles.timelineContent}>
                          <strong>Claim Verified</strong>
                          <span>{new Date(claim.verifiedAt).toLocaleString()}</span>
                        </div>
                      </div>
                    )}

                    {claim.rejectedAt && (
                      <div style={styles.timelineItem}>
                        <div style={styles.timelineDot}></div>
                        <div style={styles.timelineContent}>
                          <strong>Claim Rejected</strong>
                          <span>{new Date(claim.rejectedAt).toLocaleString()}</span>
                        </div>
                      </div>
                    )}
                  </div>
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
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
  },
  
  // Hero Section
  heroSection: {
    background: 'linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)',
    color: 'white',
    padding: '3rem 1rem',
    textAlign: 'center',
  },
  heroContent: {
    maxWidth: '800px',
    margin: '0 auto',
  },
  heroTitle: {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    marginBottom: '0.5rem',
  },
  heroSubtitle: {
    fontSize: '1.2rem',
    opacity: 0.9,
  },

  // Stats Grid
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1.5rem',
    padding: '2rem',
    maxWidth: '1200px',
    margin: '-3rem auto 2rem auto',
    position: 'relative',
    zIndex: 2,
  },
  statCard: {
    backgroundColor: 'white',
    padding: '2rem 1.5rem',
    borderRadius: '16px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
    textAlign: 'center',
    borderLeft: '4px solid #8b5cf6',
    transition: 'transform 0.3s ease',
  },
  statIcon: {
    fontSize: '2.5rem',
    marginBottom: '1rem',
  },
  statNumber: {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    color: '#2d3748',
    marginBottom: '0.5rem',
  },
  statLabel: {
    color: '#718096',
    fontWeight: '600',
    fontSize: '0.9rem',
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },

  // Filter Tabs
  filterTabs: {
    display: 'flex',
    gap: '0.5rem',
    justifyContent: 'center',
    marginBottom: '2rem',
    padding: '0 1rem',
    flexWrap: 'wrap',
  },
  tab: {
    padding: '0.75rem 1.5rem',
    backgroundColor: 'white',
    border: '2px solid #e2e8f0',
    borderRadius: '25px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '600',
    color: '#64748b',
    transition: 'all 0.3s ease',
  },
  activeTab: {
    backgroundColor: '#8b5cf6',
    color: 'white',
    borderColor: '#8b5cf6',
    transform: 'translateY(-2px)',
    boxShadow: '0 5px 15px rgba(139, 92, 246, 0.3)',
  },

  // Content
  content: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 1rem 3rem 1rem',
  },

  // Claims Grid
  claimsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
    gap: '2rem',
  },

  // Claim Card
  claimCard: {
    backgroundColor: 'white',
    borderRadius: '20px',
    padding: '1.5rem',
    boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
    border: '1px solid #f1f5f9',
    transition: 'all 0.3s ease',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
  },
  statusSection: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  statusBadge: {
    color: 'white',
    padding: '0.4rem 1rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  roleBadge: {
    backgroundColor: '#e0e7ff',
    color: '#3730a3',
    padding: '0.4rem 1rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: 'bold',
  },
  claimDate: {
    fontSize: '0.8rem',
    color: '#94a3b8',
    fontWeight: '500',
  },
  itemTitle: {
    fontSize: '1.3rem',
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: '0.75rem',
    lineHeight: '1.4',
  },
  itemDescription: {
    color: '#64748b',
    lineHeight: '1.6',
    marginBottom: '1.5rem',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  cardDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    marginBottom: '1.5rem',
  },
  detailItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    color: '#475569',
    fontSize: '0.9rem',
  },
  detailIcon: {
    fontSize: '1rem',
  },
  userSection: {
    marginBottom: '1.5rem',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  userLabel: {
    fontSize: '0.8rem',
    color: '#6b7280',
    fontWeight: '600',
  },
  userName: {
    fontWeight: '600',
    color: '#374151',
  },
  userEmail: {
    fontSize: '0.8rem',
    color: '#6b7280',
  },

  // Status Messages
  statusMessages: {
    marginBottom: '1.5rem',
  },
  pendingMessage: {
    display: 'flex',
    gap: '1rem',
    padding: '1rem',
    backgroundColor: '#fffbeb',
    border: '1px solid #fed7aa',
    borderRadius: '12px',
  },
  successMessage: {
    display: 'flex',
    gap: '1rem',
    padding: '1rem',
    backgroundColor: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '12px',
  },
  errorMessage: {
    display: 'flex',
    gap: '1rem',
    padding: '1rem',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '12px',
  },
  infoMessage: {
    display: 'flex',
    gap: '1rem',
    padding: '1rem',
    backgroundColor: '#f0f9ff',
    border: '1px solid #bae6fd',
    borderRadius: '12px',
  },
  messageIcon: {
    fontSize: '1.5rem',
    flexShrink: 0,
  },
  messageContent: {
    flex: 1,
  },

  // Action Buttons
  actionButtons: {
    display: 'flex',
    gap: '0.75rem',
    marginBottom: '1.5rem',
  },
  viewButton: {
    flex: 1,
    padding: '0.75rem 1rem',
    backgroundColor: '#3b82f6',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '12px',
    textAlign: 'center',
    fontSize: '0.9rem',
    fontWeight: '600',
    transition: 'all 0.3s ease',
  },
  chatButton: {
    flex: 1,
    padding: '0.75rem 1rem',
    backgroundColor: '#10b981',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '12px',
    textAlign: 'center',
    fontSize: '0.9rem',
    fontWeight: '600',
    transition: 'all 0.3s ease',
  },

  // Timeline
  timeline: {
    borderTop: '1px solid #e2e8f0',
    paddingTop: '1rem',
  },
  timelineItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '0.75rem',
  },
  timelineDot: {
    width: '8px',
    height: '8px',
    backgroundColor: '#8b5cf6',
    borderRadius: '50%',
    flexShrink: 0,
  },
  timelineContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },

  // Loading State
  loadingContainer: {
    textAlign: 'center',
    padding: '4rem 2rem',
    color: '#64748b',
  },
  loadingSpinner: {
    width: '50px',
    height: '50px',
    border: '4px solid #e2e8f0',
    borderTop: '4px solid #8b5cf6',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    margin: '0 auto 1rem auto',
  },

  // Empty State
  emptyState: {
    textAlign: 'center',
    padding: '4rem 2rem',
    backgroundColor: 'white',
    borderRadius: '20px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
    margin: '2rem 0',
  },
  emptyIcon: {
    fontSize: '4rem',
    marginBottom: '1.5rem',
  },
  emptyActions: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    marginTop: '2rem',
    flexWrap: 'wrap',
  },
  emptyButton: {
    padding: '1rem 2rem',
    backgroundColor: '#8b5cf6',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '50px',
    fontWeight: 'bold',
    fontSize: '1rem',
    transition: 'all 0.3s ease',
  },
  emptyButtonSecondary: {
    padding: '1rem 2rem',
    backgroundColor: 'transparent',
    color: '#8b5cf6',
    textDecoration: 'none',
    borderRadius: '50px',
    fontWeight: 'bold',
    fontSize: '1rem',
    border: '2px solid #8b5cf6',
    transition: 'all 0.3s ease',
  },

  // Login Card
  loginCard: {
    textAlign: 'center',
    padding: '4rem 2rem',
    backgroundColor: 'white',
    borderRadius: '20px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
    maxWidth: '400px',
    margin: '4rem auto',
  },
  loginIcon: {
    fontSize: '4rem',
    marginBottom: '1.5rem',
  },
  loginButton: {
    display: 'inline-block',
    marginTop: '1.5rem',
    padding: '1rem 2rem',
    backgroundColor: '#8b5cf6',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '50px',
    fontWeight: 'bold',
    fontSize: '1.1rem',
    transition: 'all 0.3s ease',
  },
};

// Add CSS animation for spinner
const spinnerStyle = document.createElement('style');
spinnerStyle.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;
document.head.appendChild(spinnerStyle);

export default MyClaims;