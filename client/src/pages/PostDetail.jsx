import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { postService } from '../services/postService';
import { claimService } from '../services/claimService';

const PostDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [claimData, setClaimData] = useState({ finderHiddenResponse: '' });
  const [claimLoading, setClaimLoading] = useState(false);

  useEffect(() => {
    loadPost();
  }, [id]);

  const loadPost = async () => {
    try {
      setLoading(true);
      const postData = await postService.getPostById(id);
      setPost(postData);
    } catch (error) {
      setError('Post not found');
      console.error('Failed to load post:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClaimSubmit = async (e) => {
    e.preventDefault();
    setClaimLoading(true);
    setError('');

    if (!user) {
      setError('Please login to claim this item');
      setClaimLoading(false);
      return;
    }

    try {
      await claimService.createClaim(id, claimData.finderHiddenResponse);
      setShowClaimForm(false);
      alert('Claim submitted successfully! Admin will verify your claim.');
      navigate('/my-claims');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit claim');
    } finally {
      setClaimLoading(false);
    }
  };

  const getPostTypeColor = (type) => {
    return type === 'lost' ? '#e74c3c' : '#27ae60';
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading post...</div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div style={styles.container}>
        <div style={styles.error}>
          <h3>Post Not Found</h3>
          <p>{error || 'The post you are looking for does not exist.'}</p>
          <Link to="/posts" style={styles.backLink}>← Back to Posts</Link>
        </div>
      </div>
    );
  }

  const isOwnPost = user && post.user?._id === user._id;
  const canClaim = user && !isOwnPost && post.postType === 'lost' && post.isActive;

  return (
    <div style={styles.container}>
      <Link to="/posts" style={styles.backLink}>← Back to Posts</Link>

      <div style={styles.postDetail}>
        {/* Post Header */}
        <div style={styles.postHeader}>
          <div style={styles.typeDate}>
            <span 
              style={{
                ...styles.postType,
                backgroundColor: getPostTypeColor(post.postType)
              }}
            >
              {post.postType.toUpperCase()}
            </span>
            <span style={styles.date}>
              Posted on {new Date(post.createdAt).toLocaleDateString()} at {new Date(post.createdAt).toLocaleTimeString()}
            </span>
          </div>
          
          {!post.isActive && (
            <span style={styles.inactiveBadge}>CLAIMED</span>
          )}
        </div>

        {/* Post Title and Category */}
        <h1 style={styles.title}>{post.title}</h1>
        <div style={styles.category}>
          <strong>Category:</strong> {post.category}
        </div>

        {/* Post Description */}
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Description</h3>
          <p style={styles.description}>{post.description}</p>
        </div>

        {/* Location */}
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Location</h3>
          <p style={styles.location}>📍 {post.location}</p>
        </div>

        {/* Posted By */}
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>Posted By</h3>
          <div style={styles.userInfo}>
            <span style={styles.userName}>{post.user?.name}</span>
            <span style={styles.userEmail}>{post.user?.email}</span>
          </div>
        </div>

        {/* Actions */}
        <div style={styles.actions}>
          {canClaim && (
            <button 
              onClick={() => setShowClaimForm(true)}
              style={styles.claimBtn}
            >
              🎯 I Found This Item
            </button>
          )}

          {isOwnPost && (
            <div style={styles.ownerNote}>
              <p>This is your post. You will be notified when someone claims it.</p>
            </div>
          )}

          {!user && (
            <div style={styles.loginPrompt}>
              <p>
                <Link to="/login">Login</Link> to claim this item or report similar items.
              </p>
            </div>
          )}
        </div>

        {/* Claim Form Modal */}
        {showClaimForm && (
          <div style={styles.modalOverlay}>
            <div style={styles.modal}>
              <h3>Claim This Item</h3>
              <p style={styles.modalText}>
                To prove you found this item, please provide the verification details that only the true owner would know.
              </p>

              {error && (
                <div style={styles.error}>
                  {error}
                </div>
              )}

              <form onSubmit={handleClaimSubmit} style={styles.claimForm}>
                <div style={styles.formGroup}>
                  <label htmlFor="finderHiddenResponse">
                    Verification Details *
                    <span style={styles.helpText}>
                      Provide the specific details that match the owner's hidden description
                    </span>
                  </label>
                  <textarea
                    id="finderHiddenResponse"
                    value={claimData.finderHiddenResponse}
                    onChange={(e) => setClaimData({ finderHiddenResponse: e.target.value })}
                    required
                    style={styles.textarea}
                    placeholder="Describe the specific features, marks, or details that prove you have this item..."
                    rows="4"
                    maxLength="500"
                  />
                </div>

                <div style={styles.note}>
                  <strong>Note:</strong> Your claim will be reviewed by an admin. If verified, you'll be able to chat with the owner securely.
                </div>

                <div style={styles.modalActions}>
                  <button 
                    type="button"
                    onClick={() => setShowClaimForm(false)}
                    style={styles.cancelBtn}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={claimLoading}
                    style={styles.submitClaimBtn}
                  >
                    {claimLoading ? 'Submitting...' : 'Submit Claim'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '2rem 1rem',
  },
  backLink: {
    display: 'inline-block',
    color: '#3498db',
    textDecoration: 'none',
    marginBottom: '2rem',
    fontSize: '1rem',
  },
  postDetail: {
    backgroundColor: 'white',
    border: '1px solid #ddd',
    borderRadius: '8px',
    padding: '2rem',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
  },
  postHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  typeDate: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  postType: {
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: 'bold',
  },
  date: {
    fontSize: '0.9rem',
    color: '#666',
  },
  inactiveBadge: {
    backgroundColor: '#95a5a6',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: 'bold',
  },
  title: {
    fontSize: '2rem',
    marginBottom: '1rem',
    color: '#2c3e50',
  },
  category: {
    fontSize: '1.1rem',
    color: '#666',
    marginBottom: '2rem',
    paddingBottom: '1rem',
    borderBottom: '1px solid #eee',
  },
  section: {
    marginBottom: '2rem',
  },
  sectionTitle: {
    fontSize: '1.2rem',
    marginBottom: '0.5rem',
    color: '#2c3e50',
  },
  description: {
    fontSize: '1.1rem',
    lineHeight: '1.6',
    color: '#555',
  },
  location: {
    fontSize: '1.1rem',
    color: '#555',
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  userName: {
    fontSize: '1.1rem',
    fontWeight: 'bold',
  },
  userEmail: {
    color: '#666',
  },
  actions: {
    marginTop: '2rem',
    paddingTop: '1rem',
    borderTop: '1px solid #eee',
  },
  claimBtn: {
    padding: '1rem 2rem',
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1.1rem',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
  ownerNote: {
    padding: '1rem',
    backgroundColor: '#e8f4fd',
    border: '1px solid #b6d7fe',
    borderRadius: '4px',
  },
  loginPrompt: {
    padding: '1rem',
    backgroundColor: '#fff3cd',
    border: '1px solid #ffeaa7',
    borderRadius: '4px',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    width: '90%',
    maxWidth: '500px',
    maxHeight: '90vh',
    overflow: 'auto',
  },
  modalText: {
    marginBottom: '1.5rem',
    color: '#666',
  },
  claimForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  textarea: {
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '1rem',
    resize: 'vertical',
    fontFamily: 'inherit',
  },
  helpText: {
    display: 'block',
    fontSize: '0.8rem',
    color: '#666',
    marginTop: '0.25rem',
    fontWeight: 'normal',
  },
  note: {
    padding: '1rem',
    backgroundColor: '#f8f9fa',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '0.9rem',
  },
  modalActions: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'flex-end',
  },
  cancelBtn: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#95a5a6',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  submitClaimBtn: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  loading: {
    textAlign: 'center',
    padding: '3rem',
    fontSize: '1.2rem',
    color: '#666',
  },
  error: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
    padding: '1rem',
    borderRadius: '4px',
    marginBottom: '1rem',
  }
};

export default PostDetail;