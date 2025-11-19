import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { postService } from '../services/postService';

const ReportFound = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    location: '',
    hiddenDetails: '',
    images: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!user) {
      setError('Please login to report a found item');
      setLoading(false);
      return;
    }

    try {
      const postData = {
        ...formData,
        postType: 'found'
      };
      
      await postService.createPost(postData);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    'Electronics',
    'Books & Notes',
    'Clothing',
    'Accessories',
    'Bags & Backpacks',
    'Keys',
    'ID Cards',
    'Water Bottles',
    'Other'
  ];

  const nextStep = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  return (
    <div style={styles.container}>
      {/* Header Section */}
      <div style={styles.heroSection}>
        <div style={styles.heroContent}>
          <div style={styles.heroIcon}>🔍</div>
          <h1 style={styles.heroTitle}>Report Found Item</h1>
          <p style={styles.heroSubtitle}>Help reunite lost items with their grateful owners</p>
        </div>
      </div>

      {/* Progress Steps */}
      <div style={styles.progressContainer}>
        <div style={styles.progressSteps}>
          {[1, 2, 3].map(step => (
            <div key={step} style={styles.stepContainer}>
              <div 
                style={{
                  ...styles.stepCircle,
                  ...(currentStep >= step ? styles.stepActive : styles.stepInactive)
                }}
              >
                {step}
              </div>
              <div style={styles.stepLabel}>
                {step === 1 && 'Basic Info'}
                {step === 2 && 'Details'}
                {step === 3 && 'Verification'}
              </div>
            </div>
          ))}
          <div 
            style={{
              ...styles.progressBar,
              background: `linear-gradient(90deg, #27ae60 ${(currentStep - 1) * 50}%, #e2e8f0 ${(currentStep - 1) * 50}%)`
            }}
          />
        </div>
      </div>

      <div style={styles.formWrapper}>
        <div style={styles.formContainer}>
          {error && (
            <div style={styles.error}>
              <span style={styles.errorIcon}>⚠️</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={styles.form}>
            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <div style={styles.stepContent}>
                <div style={styles.stepHeader}>
                  <h2 style={styles.stepTitle}>What did you find? 🎁</h2>
                  <p style={styles.stepDescription}>Let's start with the basic information about the found item</p>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    <span style={styles.labelText}>Item Title *</span>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      required
                      style={styles.input}
                      placeholder="e.g., Black iPhone found in library"
                      maxLength="100"
                    />
                  </label>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    <span style={styles.labelText}>Category *</span>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      required
                      style={styles.select}
                    >
                      <option value="">Choose a category</option>
                      {categories.map(cat => (
                        <option key={cat} value={cat} style={styles.option}>{cat}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    <span style={styles.labelText}>Location Found *</span>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      required
                      style={styles.input}
                      placeholder="e.g., Main Library 2nd floor, Room 205"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Step 2: Detailed Description */}
            {currentStep === 2 && (
              <div style={styles.stepContent}>
                <div style={styles.stepHeader}>
                  <h2 style={styles.stepTitle}>Describe the item 📝</h2>
                  <p style={styles.stepDescription}>Help the owner recognize and identify their lost item</p>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    <span style={styles.labelText}>Detailed Description *</span>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      required
                      style={styles.textarea}
                      placeholder="Describe the found item in detail... 
• Color, brand, and model
• Condition and any visible damage  
• Specific location where found
• Time and date of discovery
• Any accessories included"
                      rows="6"
                      maxLength="500"
                    />
                    <div style={styles.charCount}>
                      {formData.description.length}/500 characters
                    </div>
                  </label>
                </div>
              </div>
            )}

            {/* Step 3: Verification Details */}
            {currentStep === 3 && (
              <div style={styles.stepContent}>
                <div style={styles.stepHeader}>
                  <h2 style={styles.stepTitle}>Verification Setup 🔒</h2>
                  <p style={styles.stepDescription}>Set up questions to verify the true owner</p>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    <span style={styles.labelText}>
                      Verification Questions *
                      <span style={styles.helpText}>
                        Ask specific questions that only the true owner can answer.
                      </span>
                    </span>
                    <textarea
                      name="hiddenDetails"
                      value={formData.hiddenDetails}
                      onChange={handleChange}
                      required
                      style={styles.textarea}
                      placeholder="Ask questions to verify ownership:
• What specific marks or scratches does it have?
• What are the contents or personal items inside?
• Are there any custom settings or modifications?
• What unique features can they describe?"
                      rows="5"
                      maxLength="500"
                    />
                    <div style={styles.charCount}>
                      {formData.hiddenDetails.length}/500 characters
                    </div>
                  </label>
                </div>

                <div style={styles.securityNote}>
                  <div style={styles.securityIcon}>🛡️</div>
                  <div style={styles.securityContent}>
                    <strong>Safe & Secure Process</strong>
                    <p>Contact information remains private until admin verification. This ensures only the legitimate owner can claim the item.</p>
                  </div>
                </div>

                <div style={styles.successNote}>
                  <div style={styles.successIcon}>🌟</div>
                  <div style={styles.successContent}>
                    <strong>You're doing a great thing!</strong>
                    <p>Your effort to return this item will make someone's day. Thank you for being honest and helpful!</p>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div style={styles.navigation}>
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={prevStep}
                  style={styles.backButton}
                >
                  ← Previous
                </button>
              )}
              
              {currentStep < 3 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  style={styles.nextButton}
                  disabled={!formData.title || !formData.category || !formData.location}
                >
                  Continue →
                </button>
              ) : (
                <button 
                  type="submit" 
                  disabled={loading || !formData.description || !formData.hiddenDetails}
                  style={{
                    ...styles.submitButton,
                    ...((loading || !formData.description || !formData.hiddenDetails) ? styles.submitButtonDisabled : {})
                  }}
                >
                  {loading ? (
                    <>
                      <div style={styles.spinner}></div>
                      Reporting Item...
                    </>
                  ) : (
                    '🎯 Report Found Item'
                  )}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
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
    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    color: 'white',
    padding: '3rem 1rem',
    textAlign: 'center',
  },
  heroContent: {
    maxWidth: '600px',
    margin: '0 auto',
  },
  heroIcon: {
    fontSize: '4rem',
    marginBottom: '1rem',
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

  // Progress Steps
  progressContainer: {
    padding: '2rem 1rem',
    backgroundColor: 'white',
  },
  progressSteps: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    maxWidth: '500px',
    margin: '0 auto',
    position: 'relative',
  },
  stepContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    zIndex: 2,
  },
  stepCircle: {
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '1.1rem',
    marginBottom: '0.5rem',
    transition: 'all 0.3s ease',
  },
  stepActive: {
    backgroundColor: '#10b981',
    color: 'white',
    boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)',
  },
  stepInactive: {
    backgroundColor: '#e2e8f0',
    color: '#64748b',
  },
  stepLabel: {
    fontSize: '0.8rem',
    fontWeight: '600',
    color: '#64748b',
    textAlign: 'center',
  },
  progressBar: {
    position: 'absolute',
    top: '25px',
    left: '50px',
    right: '50px',
    height: '4px',
    borderRadius: '2px',
    zIndex: 1,
  },

  // Form Wrapper
  formWrapper: {
    padding: '0 1rem 3rem 1rem',
  },
  formContainer: {
    maxWidth: '600px',
    margin: '0 auto',
    backgroundColor: 'white',
    borderRadius: '20px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
    overflow: 'hidden',
  },

  // Form Styles
  form: {
    padding: '2.5rem',
  },
  stepContent: {
    animation: 'fadeIn 0.5s ease-in',
  },
  stepHeader: {
    textAlign: 'center',
    marginBottom: '2.5rem',
  },
  stepTitle: {
    fontSize: '1.8rem',
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: '0.5rem',
  },
  stepDescription: {
    color: '#64748b',
    fontSize: '1.1rem',
  },

  // Form Elements
  formGroup: {
    marginBottom: '1.5rem',
  },
  label: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  labelText: {
    fontWeight: '600',
    color: '#374151',
    fontSize: '0.95rem',
  },
  input: {
    padding: '1rem 1.25rem',
    border: '2px solid #e2e8f0',
    borderRadius: '12px',
    fontSize: '1rem',
    color: '#1e293b',
    transition: 'all 0.3s ease',
    backgroundColor: '#f8fafc',
  },
  textarea: {
    padding: '1rem 1.25rem',
    border: '2px solid #e2e8f0',
    borderRadius: '12px',
    fontSize: '1rem',
    color: '#1e293b',
    resize: 'vertical',
    fontFamily: 'inherit',
    minHeight: '120px',
    transition: 'all 0.3s ease',
    backgroundColor: '#f8fafc',
    lineHeight: '1.5',
  },
  select: {
    padding: '1rem 1.25rem',
    border: '2px solid #e2e8f0',
    borderRadius: '12px',
    fontSize: '1rem',
    color: '#1e293b',
    backgroundColor: '#f8fafc',
    transition: 'all 0.3s ease',
  },
  option: {
    color: '#1e293b',
    backgroundColor: 'white',
    padding: '12px',
  },
  charCount: {
    fontSize: '0.8rem',
    color: '#64748b',
    textAlign: 'right',
    marginTop: '0.25rem',
  },

  // Help Text
  helpText: {
    display: 'block',
    fontSize: '0.8rem',
    color: '#6b7280',
    fontWeight: 'normal',
    marginTop: '0.25rem',
  },

  // Security Note
  securityNote: {
    display: 'flex',
    gap: '1rem',
    padding: '1.5rem',
    backgroundColor: '#f0f9ff',
    border: '1px solid #bae6fd',
    borderRadius: '12px',
    marginTop: '2rem',
    marginBottom: '1rem',
  },
  securityIcon: {
    fontSize: '1.5rem',
    flexShrink: 0,
  },
  securityContent: {
    flex: 1,
  },

  // Success Note
  successNote: {
    display: 'flex',
    gap: '1rem',
    padding: '1.5rem',
    backgroundColor: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '12px',
  },
  successIcon: {
    fontSize: '1.5rem',
    flexShrink: 0,
  },
  successContent: {
    flex: 1,
  },

  // Navigation
  navigation: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '2.5rem',
    paddingTop: '2rem',
    borderTop: '1px solid #e2e8f0',
  },
  backButton: {
    padding: '1rem 1.5rem',
    backgroundColor: 'transparent',
    color: '#64748b',
    border: '2px solid #e2e8f0',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
  nextButton: {
    padding: '1rem 2rem',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    marginLeft: 'auto',
  },
  submitButton: {
    padding: '1rem 2rem',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '1.1rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginLeft: 'auto',
  },
  submitButtonDisabled: {
    backgroundColor: '#cbd5e1',
    cursor: 'not-allowed',
    transform: 'none',
  },

  // Error Styling
  error: {
    backgroundColor: '#fef2f2',
    color: '#dc2626',
    padding: '1rem 1.5rem',
    borderRadius: '12px',
    marginBottom: '2rem',
    border: '1px solid #fecaca',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  errorIcon: {
    fontSize: '1.2rem',
  },

  // Spinner
  spinner: {
    width: '16px',
    height: '16px',
    border: '2px solid transparent',
    borderTop: '2px solid white',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
};

// Add CSS animations
const animationStyle = document.createElement('style');
animationStyle.textContent = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
  
  input:focus, textarea:focus, select:focus {
    outline: none;
    border-color: #10b981 !important;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1) !important;
  }
  
  button:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0,0,0,0.15);
  }
`;
document.head.appendChild(animationStyle);

export default ReportFound;