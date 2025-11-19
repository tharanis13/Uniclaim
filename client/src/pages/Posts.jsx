import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { postService } from '../services/postService';

const Posts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    q: '',
    type: '',
    location: '',
    category: ''
  });
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async (searchFilters = {}) => {
    try {
      setLoading(true);
      const data = await postService.getAllPosts(searchFilters);
      setPosts(data);
    } catch (error) {
      console.error('Failed to load posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    loadPosts(newFilters);
  };

  const clearFilters = () => {
    const clearedFilters = { q: '', type: '', location: '', category: '' };
    setFilters(clearedFilters);
    setActiveCategory('all');
    loadPosts(clearedFilters);
  };

  const getPostStats = () => {
    const total = posts.length;
    const lost = posts.filter(p => p.postType === 'lost').length;
    const found = posts.filter(p => p.postType === 'found').length;
    
    return { total, lost, found };
  };

  const stats = getPostStats();

  const categories = [
    { name: 'Electronics', icon: '📱' },
    { name: 'Books & Notes', icon: '📚' },
    { name: 'Clothing', icon: '👕' },
    { name: 'Accessories', icon: '👓' },
    { name: 'Bags & Backpacks', icon: '🎒' },
    { name: 'Keys', icon: '🔑' },
    { name: 'ID Cards', icon: '🪪' },
    { name: 'Water Bottles', icon: '💧' },
    { name: 'Other', icon: '📦' }
  ];

  const quickCategories = [
    { name: 'all', label: 'All Items', icon: '📋', color: '#8b5cf6' },
    { name: 'lost', label: 'Lost Items', icon: '😔', color: '#ef4444' },
    { name: 'found', label: 'Found Items', icon: '🔍', color: '#10b981' }
  ];

  return (
    <div style={styles.container}>
      {/* Hero Section */}
      <div style={styles.heroSection}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>Lost & Found Hub</h1>
          <p style={styles.heroSubtitle}>Browse items reported by our campus community</p>
          
          <div style={styles.heroStats}>
            <div style={styles.statItem}>
              <div style={styles.statNumber}>{stats.total}</div>
              <div style={styles.statLabel}>Total Items</div>
            </div>
            <div style={styles.statItem}>
              <div style={styles.statNumber}>{stats.lost}</div>
              <div style={styles.statLabel}>Lost Items</div>
            </div>
            <div style={styles.statItem}>
              <div style={styles.statNumber}>{stats.found}</div>
              <div style={styles.statLabel}>Found Items</div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Category Filters */}
      <div style={styles.quickFilters}>
        {quickCategories.map(cat => (
          <button
            key={cat.name}
            style={{
              ...styles.quickFilter,
              ...(activeCategory === cat.name ? styles.quickFilterActive : {}),
              borderLeft: `4px solid ${cat.color}`
            }}
            onClick={() => {
              setActiveCategory(cat.name);
              handleFilterChange('type', cat.name === 'all' ? '' : cat.name);
            }}
          >
            <span style={styles.quickFilterIcon}>{cat.icon}</span>
            <span style={styles.quickFilterLabel}>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Advanced Filters */}
      <div style={styles.filtersCard}>
        <div style={styles.filterHeader}>
          <h3 style={styles.filterTitle}>🔍 Advanced Search</h3>
          <button onClick={clearFilters} style={styles.clearButton}>
            🗑️ Clear All
          </button>
        </div>

        <div style={styles.searchSection}>
          <div style={styles.searchContainer}>
            <span style={styles.searchIcon}>🔎</span>
            <input
              type="text"
              placeholder="Search by item name, description..."
              value={filters.q}
              onChange={(e) => handleFilterChange('q', e.target.value)}
              style={styles.searchInput}
            />
          </div>
        </div>

        <div style={styles.filterGrid}>
          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Item Type</label>
            <select
              value={filters.type}
              onChange={(e) => handleFilterChange('type', e.target.value)}
              style={styles.filterSelect}
            >
              <option value="">All Types</option>
              <option value="lost">😔 Lost Items</option>
              <option value="found">🔍 Found Items</option>
            </select>
          </div>

          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Category</label>
            <select
              value={filters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              style={styles.filterSelect}
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.name} value={cat.name}>
                  {cat.icon} {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.filterGroup}>
            <label style={styles.filterLabel}>Location</label>
            <input
              type="text"
              placeholder="Campus location..."
              value={filters.location}
              onChange={(e) => handleFilterChange('location', e.target.value)}
              style={styles.filterInput}
            />
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div style={styles.resultsHeader}>
        <h2 style={styles.resultsTitle}>
          {posts.length} {posts.length === 1 ? 'Item' : 'Items'} Found
          {filters.q && ` for "${filters.q}"`}
          {filters.type && ` • ${filters.type === 'lost' ? 'Lost' : 'Found'} Items`}
        </h2>
      </div>

      {/* Posts Grid */}
      {loading ? (
        <div style={styles.loadingContainer}>
          <div style={styles.loadingSpinner}></div>
          <p style={styles.loadingText}>Discovering campus items...</p>
        </div>
      ) : (
        <div style={styles.content}>
          {posts.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>🔍</div>
              <h3 style={styles.emptyTitle}>No items found</h3>
              <p style={styles.emptyText}>
                {filters.q || filters.type || filters.category || filters.location 
                  ? "Try adjusting your search filters or browse all items."
                  : "Be the first to report a lost or found item!"}
              </p>
              <div style={styles.emptyActions}>
                <button onClick={clearFilters} style={styles.emptyButton}>
                  🔄 Show All Items
                </button>
                <Link to="/report-lost" style={styles.emptyButtonSecondary}>
                  📝 Report Lost Item
                </Link>
              </div>
            </div>
          ) : (
            <div style={styles.postsGrid}>
              {posts.map(post => (
                <div key={post._id} style={styles.postCard}>
                  {/* Card Header */}
                  <div style={styles.cardHeader}>
                    <div style={styles.typeSection}>
                      <span 
                        style={{
                          ...styles.postType,
                          backgroundColor: post.postType === 'lost' ? '#ef4444' : '#10b981'
                        }}
                      >
                        {post.postType === 'lost' ? '😔 LOST' : '🔍 FOUND'}
                      </span>
                      <span style={styles.postDate}>
                        {new Date(post.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    {!post.isActive && (
                      <span style={styles.claimedBadge}>✅ CLAIMED</span>
                    )}
                  </div>

                  {/* Card Content */}
                  <h3 style={styles.postTitle}>{post.title}</h3>
                  <p style={styles.postDescription}>{post.description}</p>

                  {/* Card Details */}
                  <div style={styles.cardDetails}>
                    <div style={styles.detailItem}>
                      <span style={styles.detailIcon}>📁</span>
                      <span style={styles.detailText}>{post.category}</span>
                    </div>
                    <div style={styles.detailItem}>
                      <span style={styles.detailIcon}>📍</span>
                      <span style={styles.detailText}>{post.location}</span>
                    </div>
                    <div style={styles.detailItem}>
                      <span style={styles.detailIcon}>👤</span>
                      <span style={styles.detailText}>{post.user?.name}</span>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div style={styles.cardActions}>
                    <Link 
                      to={`/posts/${post._id}`}
                      style={styles.viewButton}
                    >
                      👁️ View Details
                    </Link>
                    {post.postType === 'lost' && post.isActive && (
                      <Link 
                        to={`/claim/${post._id}`}
                        style={styles.claimButton}
                      >
                        🎯 I Found This
                      </Link>
                    )}
                  </div>

                  {/* Status Indicator */}
                  {!post.isActive && (
                    <div style={styles.claimedOverlay}>
                      <span style={styles.claimedText}>Successfully Reunited! 🎉</span>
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
    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
    color: 'white',
    padding: '3rem 1rem',
    textAlign: 'center',
  },
  heroContent: {
    maxWidth: '800px',
    margin: '0 auto',
  },
  heroTitle: {
    fontSize: '3rem',
    fontWeight: 'bold',
    marginBottom: '0.5rem',
  },
  heroSubtitle: {
    fontSize: '1.3rem',
    opacity: 0.9,
    marginBottom: '2rem',
  },
  heroStats: {
    display: 'flex',
    justifyContent: 'center',
    gap: '3rem',
    flexWrap: 'wrap',
  },
  statItem: {
    textAlign: 'center',
  },
  statNumber: {
    fontSize: '2.5rem',
    fontWeight: 'bold',
    marginBottom: '0.25rem',
  },
  statLabel: {
    fontSize: '0.9rem',
    opacity: 0.8,
    textTransform: 'uppercase',
    letterSpacing: '1px',
  },

  // Quick Filters
  quickFilters: {
    display: 'flex',
    gap: '1rem',
    padding: '1.5rem',
    maxWidth: '1200px',
    margin: '-2rem auto 2rem auto',
    position: 'relative',
    zIndex: 2,
  },
  quickFilter: {
    flex: 1,
    padding: '1.5rem 1rem',
    backgroundColor: 'white',
    border: 'none',
    borderRadius: '16px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
  },
  quickFilterActive: {
    transform: 'translateY(-5px)',
    boxShadow: '0 8px 25px rgba(0,0,0,0.15)',
  },
  quickFilterIcon: {
    fontSize: '2rem',
  },
  quickFilterLabel: {
    fontWeight: '600',
    color: '#374151',
    fontSize: '0.9rem',
  },

  // Filters Card
  filtersCard: {
    maxWidth: '1200px',
    margin: '0 auto 2rem auto',
    backgroundColor: 'white',
    borderRadius: '20px',
    padding: '2rem',
    boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
  },
  filterHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
  },
  filterTitle: {
    fontSize: '1.3rem',
    fontWeight: 'bold',
    color: '#1e293b',
    margin: 0,
  },
  clearButton: {
    padding: '0.5rem 1rem',
    backgroundColor: 'transparent',
    color: '#64748b',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    transition: 'all 0.3s ease',
  },
  searchSection: {
    marginBottom: '1.5rem',
  },
  searchContainer: {
    position: 'relative',
    maxWidth: '500px',
  },
  searchIcon: {
    position: 'absolute',
    left: '1rem',
    top: '50%',
    transform: 'translateY(-50%)',
    fontSize: '1.2rem',
    color: '#64748b',
  },
  searchInput: {
    width: '100%',
    padding: '1rem 1rem 1rem 3rem',
    border: '2px solid #e2e8f0',
    borderRadius: '12px',
    fontSize: '1rem',
    transition: 'all 0.3s ease',
    backgroundColor: '#f8fafc',
  },
  filterGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
  },
  filterGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  filterLabel: {
    fontWeight: '600',
    color: '#374151',
    fontSize: '0.9rem',
  },
  filterSelect: {
    padding: '0.75rem',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '0.9rem',
    backgroundColor: '#f8fafc',
    color: '#1e293b',
    transition: 'all 0.3s ease',
  },
  filterInput: {
    padding: '0.75rem',
    border: '2px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '0.9rem',
    backgroundColor: '#f8fafc',
    color: '#1e293b',
    transition: 'all 0.3s ease',
  },

  // Results Header
  resultsHeader: {
    maxWidth: '1200px',
    margin: '0 auto 1.5rem auto',
    padding: '0 1rem',
  },
  resultsTitle: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#1e293b',
    margin: 0,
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
  typeSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  postType: {
    color: 'white',
    padding: '0.4rem 1rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    alignSelf: 'flex-start',
  },
  postDate: {
    fontSize: '0.8rem',
    color: '#94a3b8',
    fontWeight: '500',
  },
  claimedBadge: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
    padding: '0.4rem 0.8rem',
    borderRadius: '12px',
    fontSize: '0.7rem',
    fontWeight: 'bold',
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
    opacity: 0.7,
  },
  detailText: {
    flex: 1,
  },
  cardActions: {
    display: 'flex',
    gap: '0.75rem',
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
  claimButton: {
    padding: '0.75rem 1rem',
    backgroundColor: '#10b981',
    color: 'white',
    textDecoration: 'none',
    borderRadius: '12px',
    textAlign: 'center',
    fontSize: '0.9rem',
    fontWeight: '600',
    transition: 'all 0.3s ease',
    minWidth: '140px',
  },
  claimedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '20px',
  },
  claimedText: {
    fontSize: '1.1rem',
    fontWeight: 'bold',
    color: '#10b981',
    textAlign: 'center',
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
  loadingText: {
    fontSize: '1.1rem',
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
  emptyTitle: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: '0.5rem',
  },
  emptyText: {
    color: '#64748b',
    fontSize: '1.1rem',
    marginBottom: '2rem',
  },
  emptyActions: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  emptyButton: {
    padding: '1rem 2rem',
    backgroundColor: '#8b5cf6',
    color: 'white',
    border: 'none',
    borderRadius: '50px',
    fontWeight: 'bold',
    fontSize: '1rem',
    cursor: 'pointer',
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
};

// Add CSS animation for spinner
const spinnerStyle = document.createElement('style');
spinnerStyle.textContent = `
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  input:focus, select:focus {
    outline: none;
    border-color: #8b5cf6 !important;
    box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1) !important;
  }
  
  button:hover:not(:disabled), a:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0,0,0,0.15);
  }
`;
document.head.appendChild(spinnerStyle);

export default Posts;