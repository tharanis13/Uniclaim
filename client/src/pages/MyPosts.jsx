import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { postService } from '../services/postService';

const MyPosts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadMyPosts();
    }
  }, [user]);

  const loadMyPosts = async () => {
    try {
      setLoading(true);
      const allPosts = await postService.getAllPosts();
      const myPosts = allPosts.filter(post => post.user?._id === user._id);
      setPosts(myPosts);
    } catch (error) {
      console.error('Failed to load posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (postId) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      try {
        await postService.deletePost(postId);
        setPosts(prev => prev.filter(post => post._id !== postId));
      } catch (error) {
        alert('Failed to delete post: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  const filteredPosts = posts.filter(post => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'lost') return post.postType === 'lost';
    if (activeFilter === 'found') return post.postType === 'found';
    if (activeFilter === 'active') return post.isActive;
    if (activeFilter === 'claimed') return !post.isActive;
    return true;
  });

  const getPostStats = () => {
    const total = posts.length;
    const lost = posts.filter(p => p.postType === 'lost').length;
    const found = posts.filter(p => p.postType === 'found').length;
    const active = posts.filter(p => p.isActive).length;
    const claimed = posts.filter(p => !p.isActive).length;
    
    return { total, lost, found, active, claimed };
  };

  const stats = getPostStats();

  if (!user) {
    return (
      <div style={styles.container}>
        <div style={styles.loginCard}>
          <div style={styles.loginIcon}>🔐</div>
          <h2>Access Required</h2>
          <p>Please login to view your posts</p>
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
          <h1 style={styles.heroTitle}>My Posts</h1>
          <p style={styles.heroSubtitle}>Manage your lost and found item reports</p>
          
          <div style={styles.heroActions}>
            <Link to="/report-lost" style={styles.primaryAction}>
              📝 Report Lost Item
            </Link>
            <Link to="/report-found" style={styles.secondaryAction}>
              🔍 Report Found Item
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>📋</div>
          <div style={styles.statNumber}>{stats.total}</div>
          <div style={styles.statLabel}>Total Posts</div>
        </div>
        <div style={{...styles.statCard, borderLeft: '4px solid #e74c3c'}}>
          <div style={styles.statIcon}>😔</div>
          <div style={styles.statNumber}>{stats.lost}</div>
          <div style={styles.statLabel}>Lost Items</div>
        </div>
        <div style={{...styles.statCard, borderLeft: '4px solid #27ae60'}}>
          <div style={styles.statIcon}>🎯</div>
          <div style={styles.statNumber}>{stats.found}</div>
          <div style={styles.statLabel}>Found Items</div>
        </div>
        <div style={{...styles.statCard, borderLeft: '4px solid #3498db'}}>
          <div style={styles.statIcon}>⏳</div>
          <div style={styles.statNumber}>{stats.active}</div>
          <div style={styles.statLabel}>Active</div>
        </div>
        <div style={{...styles.statCard, borderLeft: '4px solid #95a5a6'}}>
          <div style={styles.statIcon}>✅</div>
          <div style={styles.statNumber}>{stats.claimed}</div>
          <div style={styles.statLabel}>Claimed</div>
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
          All Posts
        </button>
        <button
          style={{
            ...styles.tab,
            ...(activeFilter === 'lost' ? styles.activeTab : {})
          }}
          onClick={() => setActiveFilter('lost')}
        >
          Lost Items
        </button>
        <button
          style={{
            ...styles.tab,
            ...(activeFilter === 'found' ? styles.activeTab : {})
          }}
          onClick={() => setActiveFilter('found')}
        >
          Found Items
        </button>
        <button
          style={{
            ...styles.tab,
            ...(activeFilter === 'active' ? styles.activeTab : {})
          }}
          onClick={() => setActiveFilter('active')}
        >
          Active
        </button>
        <button
          style={{
            ...styles.tab,
            ...(activeFilter === 'claimed' ? styles.activeTab : {})
          }}
          onClick={() => setActiveFilter('claimed')}
        >
          Claimed
        </button>
      </div>

      {/* Posts Grid */}
      {loading ? (
        <div style={styles.loadingContainer}>
          <div style={styles.loadingSpinner}></div>
          <p>Loading your posts...</p>
        </div>
      ) : (
        <div style={styles.content}>
          {filteredPosts.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>📭</div>
              <h3>No posts found</h3>
              <p>
                {activeFilter === 'all' 
                  ? "You haven't created any posts yet. Start by reporting a lost or found item!"
                  : `No ${activeFilter} posts found.`}
              </p>
              <div style={styles.emptyActions}>
                <Link to="/report-lost" style={styles.emptyButton}>
                  🎯 Report Lost Item
                </Link>
                <Link to="/report-found" style={styles.emptyButtonSecondary}>
                  🔍 Report Found Item
                </Link>
              </div>
            </div>
          ) : (
            <div style={styles.postsGrid}>
              {filteredPosts.map(post => (
                <div key={post._id} style={styles.postCard}>
                  {/* Card Header */}
                  <div style={styles.cardHeader}>
                    <div style={styles.typeBadge}>
                      <span 
                        style={{
                          ...styles.postType,
                          backgroundColor: post.postType === 'lost' ? '#e74c3c' : '#27ae60'
                        }}
                      >
                        {post.postType === 'lost' ? 'LOST' : 'FOUND'}
                      </span>
                      <span style={post.isActive ? styles.statusActive : styles.statusClaimed}>
                        {post.isActive ? 'ACTIVE' : 'CLAIMED'}
                      </span>
                    </div>
                    <span style={styles.postDate}>
                      {new Date(post.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Card Content */}
                  <h3 style={styles.postTitle}>{post.title}</h3>
                  <p style={styles.postDescription}>{post.description}</p>

                  {/* Card Details */}
                  <div style={styles.cardDetails}>
                    <div style={styles.detailItem}>
                      <span style={styles.detailIcon}>📁</span>
                      <span>{post.category}</span>
                    </div>
                    <div style={styles.detailItem}>
                      <span style={styles.detailIcon}>📍</span>
                      <span>{post.location}</span>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div style={styles.cardActions}>
                    <Link 
                      to={`/posts/${post._id}`}
                      style={styles.actionButton}
                    >
                      👁️ View Details
                    </Link>
                    
                    {post.isActive ? (
                      <button
                        onClick={() => handleDeletePost(post._id)}
                        style={styles.deleteButton}
                      >
                        🗑️ Delete
                      </button>
                    ) : (
                      <Link 
                        to="/my-claims"
                        style={styles.claimsButton}
                      >
                        📋 View Claim
                      </Link>
                    )}
                  </div>

                  {/* Claimed Banner */}
                  {!post.isActive && (
                    <div style={styles.claimedBanner}>
                      🎉 Successfully Claimed! Item returned to owner.
                    </div>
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
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
  },
  
  // Hero Section
  heroSection: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    padding: '4rem 1rem',
    textAlign: 'center',
  },
  heroContent: {
    maxWidth: '800px',
    margin: '0 auto',
  },
  heroTitle: {
    fontSize: '3rem',
    fontWeight: 'bold',
    marginBottom: '1rem',
    background: 'linear-gradient(45deg, #fff, #e0e7ff)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  heroSubtitle: {
    fontSize: '1.3rem',
    opacity: 0.9,
    marginBottom: '2rem',
  },
  heroActions: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  primaryAction: {
    padding: '1rem 2rem',
    backgroundColor: 'rgba(255,255,255,0.2)',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '50px',
    fontWeight: 'bold',
    fontSize: '1.1rem',
    backdropFilter: 'blur(10px)',
    border: '2px solid rgba(255,255,255,0.3)',
    transition: 'all 0.3s ease',
  },
  secondaryAction: {
    padding: '1rem 2rem',
    backgroundColor: 'transparent',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '50px',
    fontWeight: 'bold',
    fontSize: '1.1rem',
    border: '2px solid white',
    transition: 'all 0.3s ease',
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
    borderLeft: '4px solid #667eea',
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
    backgroundColor: '#667eea',
    color: 'white',
    borderColor: '#667eea',
    transform: 'translateY(-2px)',
    boxShadow: '0 5px 15px rgba(102, 126, 234, 0.3)',
  },

  // Content
  content: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 1rem 3rem 1rem',
  },

  // Posts Grid
  postsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))',
    gap: '2rem',
  },

  // Post Card
  postCard: {
    backgroundColor: 'white',
    borderRadius: '20px',
    padding: '1.5rem',
    boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
    border: '1px solid #f1f5f9',
    transition: 'all 0.3s ease',
    position: 'relative',
    overflow: 'hidden',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
  },
  typeBadge: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  postType: {
    color: 'white',
    padding: '0.4rem 1rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  statusActive: {
    backgroundColor: '#10b981',
    color: 'white',
    padding: '0.4rem 1rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: 'bold',
  },
  statusClaimed: {
    backgroundColor: '#6b7280',
    color: 'white',
    padding: '0.4rem 1rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: 'bold',
  },
  postDate: {
    fontSize: '0.8rem',
    color: '#94a3b8',
    fontWeight: '500',
  },
  postTitle: {
    fontSize: '1.3rem',
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: '0.75rem',
    lineHeight: '1.4',
  },
  postDescription: {
    color: '#64748b',
    lineHeight: '1.6',
    marginBottom: '1.5rem',
    display: '-webkit-box',
    WebkitLineClamp: 3,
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
  cardActions: {
    display: 'flex',
    gap: '0.75rem',
  },
  actionButton: {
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
  deleteButton: {
    padding: '0.75rem 1rem',
    backgroundColor: '#ef4444',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    minWidth: '100px',
  },
  claimsButton: {
    padding: '0.75rem 1rem',
    backgroundColor: '#f59e0b',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '12px',
    textAlign: 'center',
    fontSize: '0.9rem',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    minWidth: '120px',
  },
  claimedBanner: {
    marginTop: '1rem',
    padding: '0.75rem',
    backgroundColor: '#d1fae5',
    color: '#065f46',
    borderRadius: '12px',
    fontSize: '0.85rem',
    fontWeight: '600',
    textAlign: 'center',
    border: '1px solid #a7f3d0',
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
    borderTop: '4px solid #667eea',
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
    backgroundColor: '#667eea',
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
    color: '#667eea',
    textDecoration: 'none',
    borderRadius: '50px',
    fontWeight: 'bold',
    fontSize: '1rem',
    border: '2px solid #667eea',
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
    backgroundColor: '#667eea',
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

export default MyPosts;