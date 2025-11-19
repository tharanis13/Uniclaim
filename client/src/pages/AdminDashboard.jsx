import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { adminService } from '../services/adminService';

const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const [pendingClaims, setPendingClaims] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if (user && user.role === 'admin') {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsData, claimsData] = await Promise.all([
        adminService.getDashboardStats(),
        adminService.getPendingClaims()
      ]);
      setStats(statsData.stats);
      setPendingClaims(claimsData);
    } catch (error) {
      console.error('Failed to load admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyClaim = async (claimId) => {
    try {
      setActionLoading(claimId);
      await adminService.verifyClaim(claimId);
      await loadDashboardData(); // Refresh data
      alert('Claim verified successfully! Chat has been unlocked.');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to verify claim');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectClaim = async (claimId) => {
    if (window.confirm('Are you sure you want to reject this claim? This action cannot be undone.')) {
      try {
        setActionLoading(claimId);
        await adminService.rejectClaim(claimId);
        await loadDashboardData(); // Refresh data
        alert('Claim rejected successfully.');
      } catch (error) {
        alert(error.response?.data?.message || 'Failed to reject claim');
      } finally {
        setActionLoading(null);
      }
    }
  };

  const handleRequestMoreInfo = async (claimId) => {
    try {
      setActionLoading(claimId);
      await adminService.requestMoreInfo(claimId);
      alert('More information requested from both parties.');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to request more info');
    } finally {
      setActionLoading(null);
    }
  };

  // Check if user is admin
  if (!user || user.role !== 'admin') {
    return (
      <div style={styles.container}>
        <div style={styles.accessDenied}>
          <h2>🔒 Access Denied</h2>
          <p>You must be an administrator to access this page.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading admin dashboard...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>Admin Dashboard</h1>
        <p>Manage claims, users, and platform content</p>
      </div>

      {/* Stats Cards */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <h3>Total Users</h3>
          <div style={styles.statNumber}>{stats.totalUsers || 0}</div>
        </div>
        <div style={styles.statCard}>
          <h3>Total Posts</h3>
          <div style={styles.statNumber}>{stats.totalPosts || 0}</div>
        </div>
        <div style={styles.statCard}>
          <h3>Total Claims</h3>
          <div style={styles.statNumber}>{stats.totalClaims || 0}</div>
        </div>
        <div style={styles.statCard}>
          <h3>Pending Claims</h3>
          <div style={{...styles.statNumber, color: '#e74c3c'}}>
            {stats.pendingClaims || 0}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={styles.tabs}>
        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'dashboard' ? styles.activeTab : {})
          }}
          onClick={() => setActiveTab('dashboard')}
        >
          Pending Claims
        </button>
        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'users' ? styles.activeTab : {})
          }}
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
        <button
          style={{
            ...styles.tab,
            ...(activeTab === 'posts' ? styles.activeTab : {})
          }}
          onClick={() => setActiveTab('posts')}
        >
          Posts
        </button>
      </div>

      {/* Pending Claims Tab */}
      {activeTab === 'dashboard' && (
        <div style={styles.tabContent}>
          <h2>Pending Claims ({pendingClaims.length})</h2>
          {pendingClaims.length === 0 ? (
            <div style={styles.empty}>
              <h3>No pending claims</h3>
              <p>All claims have been processed. Great job! 🎉</p>
            </div>
          ) : (
            <div style={styles.claimsList}>
              {pendingClaims.map(claim => (
                <div key={claim._id} style={styles.claimCard}>
                  <div style={styles.claimHeader}>
                    <h3>{claim.post?.title}</h3>
                    <span style={styles.claimDate}>
                      Claimed on {new Date(claim.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div style={styles.claimDetails}>
                    <div style={styles.detailSection}>
                      <h4>📝 Post Details</h4>
                      <p><strong>Type:</strong> {claim.post?.postType}</p>
                      <p><strong>Category:</strong> {claim.post?.category}</p>
                      <p><strong>Location:</strong> {claim.post?.location}</p>
                      <p><strong>Owner:</strong> {claim.post?.user?.name} ({claim.post?.user?.email})</p>
                    </div>

                    <div style={styles.detailSection}>
                      <h4>🔍 Finder Details</h4>
                      <p><strong>Finder:</strong> {claim.finder?.name} ({claim.finder?.email})</p>
                    </div>

                    <div style={styles.verificationSection}>
                      <div style={styles.hiddenDetails}>
                        <h4>🔒 Hidden Verification Details</h4>
                        <p><strong>Owner's Hidden Details:</strong></p>
                        <div style={styles.hiddenText}>
                          {claim.post?.hiddenDetails}
                        </div>
                        <p><strong>Finder's Response:</strong></p>
                        <div style={styles.hiddenText}>
                          {claim.finderHiddenResponse}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div style={styles.claimActions}>
                    <button
                      onClick={() => handleVerifyClaim(claim._id)}
                      disabled={actionLoading === claim._id}
                      style={styles.verifyBtn}
                    >
                      {actionLoading === claim._id ? 'Verifying...' : '✅ Verify Claim'}
                    </button>
                    
                    <button
                      onClick={() => handleRejectClaim(claim._id)}
                      disabled={actionLoading === claim._id}
                      style={styles.rejectBtn}
                    >
                      {actionLoading === claim._id ? 'Rejecting...' : '❌ Reject Claim'}
                    </button>
                    
                    <button
                      onClick={() => handleRequestMoreInfo(claim._id)}
                      disabled={actionLoading === claim._id}
                      style={styles.infoBtn}
                    >
                      ℹ️ Request More Info
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div style={styles.tabContent}>
          <h2>User Management</h2>
          <div style={styles.comingSoon}>
            <h3>🚧 Coming Soon</h3>
            <p>User management features will be implemented in the next update.</p>
          </div>
        </div>
      )}

      {/* Posts Tab */}
      {activeTab === 'posts' && (
        <div style={styles.tabContent}>
          <h2>Post Management</h2>
          <div style={styles.comingSoon}>
            <h3>🚧 Coming Soon</h3>
            <p>Post management features will be implemented in the next update.</p>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem 1rem',
    minHeight: '80vh',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  accessDenied: {
    textAlign: 'center',
    padding: '3rem',
    backgroundColor: 'white',
    border: '1px solid #ddd',
    borderRadius: '8px',
    maxWidth: '400px',
    margin: '0 auto',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    marginBottom: '2rem',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    textAlign: 'center',
    border: '1px solid #ddd',
  },
  statNumber: {
    fontSize: '2rem',
    fontWeight: 'bold',
    color: '#2c3e50',
    marginTop: '0.5rem',
  },
  tabs: {
    display: 'flex',
    gap: '0',
    marginBottom: '2rem',
    borderBottom: '1px solid #ddd',
  },
  tab: {
    padding: '1rem 2rem',
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '3px solid transparent',
    cursor: 'pointer',
    fontSize: '1rem',
    transition: 'all 0.3s',
  },
  activeTab: {
    borderBottomColor: '#3498db',
    backgroundColor: '#f8f9fa',
    fontWeight: 'bold',
  },
  tabContent: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    border: '1px solid #ddd',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  claimsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  claimCard: {
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '1.5rem',
    backgroundColor: '#f8f9fa',
  },
  claimHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  claimDate: {
    color: '#666',
    fontSize: '0.9rem',
  },
  claimDetails: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '1.5rem',
    marginBottom: '1.5rem',
  },
  detailSection: {
    padding: '1rem',
    backgroundColor: 'white',
    borderRadius: '4px',
    border: '1px solid #e0e0e0',
  },
  verificationSection: {
    gridColumn: '1 / -1',
  },
  hiddenDetails: {
    padding: '1rem',
    backgroundColor: 'white',
    borderRadius: '4px',
    border: '1px solid #e0e0e0',
  },
  hiddenText: {
    backgroundColor: '#f8f9fa',
    padding: '1rem',
    borderRadius: '4px',
    margin: '0.5rem 0 1rem 0',
    borderLeft: '4px solid #3498db',
    fontStyle: 'italic',
  },
  claimActions: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  verifyBtn: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
    flex: 1,
    minWidth: '150px',
  },
  rejectBtn: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
    flex: 1,
    minWidth: '150px',
  },
  infoBtn: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
    flex: 1,
    minWidth: '150px',
  },
  loading: {
    textAlign: 'center',
    padding: '3rem',
    fontSize: '1.2rem',
    color: '#666',
  },
  empty: {
    textAlign: 'center',
    padding: '3rem',
    color: '#666',
  },
  comingSoon: {
    textAlign: 'center',
    padding: '3rem',
    color: '#666',
  }
};

export default AdminDashboard;