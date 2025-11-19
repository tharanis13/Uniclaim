import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFocus = (fieldName) => {
    setFocusedField(fieldName);
  };

  const handleBlur = () => {
    setFocusedField(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Basic validation
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    try {
      await register(formData.name, formData.email, formData.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.background}>
        <div style={styles.shape1}></div>
        <div style={styles.shape2}></div>
      </div>
      
      <div style={styles.formContainer}>
        <div style={styles.header}>
          <div style={styles.logo}>
            <span style={styles.logoIcon}>🎓</span>
            <span style={styles.logoText}>UniClaim</span>
          </div>
          <h2 style={styles.title}>Join Our Community</h2>
          <p style={styles.subtitle}>
            Create your account and start reuniting lost items with their owners
          </p>
        </div>
        
        {error && (
          <div style={styles.error}>
            <span style={styles.errorIcon}>⚠️</span>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formRow}>
            <div style={styles.formGroup}>
              <label 
                htmlFor="name"
                style={{
                  ...styles.label,
                  ...((focusedField === 'name' || formData.name) ? styles.labelFocused : {})
                }}
              >
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                onFocus={() => handleFocus('name')}
                onBlur={handleBlur}
                required
                style={{
                  ...styles.input,
                  ...(focusedField === 'name' ? styles.inputFocused : {})
                }}
                placeholder="Enter your full name"
              />
            </div>

            <div style={styles.formGroup}>
              <label 
                htmlFor="email"
                style={{
                  ...styles.label,
                  ...((focusedField === 'email' || formData.email) ? styles.labelFocused : {})
                }}
              >
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                onFocus={() => handleFocus('email')}
                onBlur={handleBlur}
                required
                style={{
                  ...styles.input,
                  ...(focusedField === 'email' ? styles.inputFocused : {})
                }}
                placeholder="Enter your email address"
              />
            </div>
          </div>

          <div style={styles.formRow}>
            <div style={styles.formGroup}>
              <label 
                htmlFor="password"
                style={{
                  ...styles.label,
                  ...((focusedField === 'password' || formData.password) ? styles.labelFocused : {})
                }}
              >
                Password
              </label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                onFocus={() => handleFocus('password')}
                onBlur={handleBlur}
                required
                style={{
                  ...styles.input,
                  ...(focusedField === 'password' ? styles.inputFocused : {})
                }}
                placeholder="At least 6 characters"
              />
            </div>

            <div style={styles.formGroup}>
              <label 
                htmlFor="confirmPassword"
                style={{
                  ...styles.label,
                  ...((focusedField === 'confirmPassword' || formData.confirmPassword) ? styles.labelFocused : {})
                }}
              >
                Confirm Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                onFocus={() => handleFocus('confirmPassword')}
                onBlur={handleBlur}
                required
                style={{
                  ...styles.input,
                  ...(focusedField === 'confirmPassword' ? styles.inputFocused : {})
                }}
                placeholder="Confirm your password"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            style={{
              ...styles.submitBtn,
              ...(loading ? styles.submitBtnLoading : {})
            }}
          >
            {loading ? (
              <>
                <div style={styles.spinner}></div>
                Creating Account...
              </>
            ) : (
              <>
                <span style={styles.btnIcon}>🚀</span>
                Create Account
              </>
            )}
          </button>
        </form>

        <div style={styles.divider}>
          <span style={styles.dividerText}>Already have an account?</span>
        </div>

        <div style={styles.loginContainer}>
          <Link to="/login" style={styles.loginLink}>
            Sign in to your account
          </Link>
        </div>

        <div style={styles.terms}>
          <p style={styles.termsText}>
            By creating an account, you agree to our{' '}
            <Link to="/terms" style={styles.termsLink}>Terms of Service</Link> and{' '}
            <Link to="/privacy" style={styles.termsLink}>Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    padding: '1rem',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    position: 'relative',
    overflow: 'hidden',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  shape1: {
    position: 'absolute',
    width: '200px',
    height: '200px',
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.1)',
    top: '-50px',
    left: '-50px',
  },
  shape2: {
    position: 'absolute',
    width: '150px',
    height: '150px',
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.05)',
    bottom: '-30px',
    right: '-30px',
  },
  formContainer: {
    width: '100%',
    maxWidth: '600px', // WIDER: Increased from 440px to 600px
    padding: '3rem 2.5rem',
    backgroundColor: 'white',
    borderRadius: '20px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
    zIndex: 2,
    position: 'relative',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2rem',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    marginBottom: '1rem',
  },
  logoIcon: {
    fontSize: '2rem',
  },
  logoText: {
    fontSize: '1.5rem',
    fontWeight: '700',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: '700',
    color: '#2d3748',
    margin: '0.5rem 0',
  },
  subtitle: {
    color: '#718096',
    fontSize: '0.95rem',
    margin: 0,
    lineHeight: '1.5',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr', // TWO COLUMNS for wider layout
    gap: '1.5rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#4a5568',
    transition: 'all 0.2s ease',
    marginLeft: '0.25rem',
  },
  labelFocused: {
    color: '#667eea',
  },
  input: {
    padding: '1rem 1.25rem',
    border: '2px solid #e2e8f0',
    borderRadius: '12px',
    fontSize: '1rem',
    transition: 'all 0.2s ease',
    backgroundColor: '#fafafa',
    outline: 'none',
    color: '#2d3748',
    fontFamily: 'inherit',
    width: '100%', // Ensure full width within grid
  },
  inputFocused: {
    borderColor: '#667eea',
    backgroundColor: 'white',
    boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.1)',
  },
  submitBtn: {
    padding: '1rem 1.5rem',
    background: 'linear-gradient(135deg, #27ae60 0%, #219a52 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '1rem',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    boxShadow: '0 4px 15px rgba(39, 174, 96, 0.3)',
    fontFamily: 'inherit',
    width: '100%',
  },
  submitBtnLoading: {
    opacity: 0.8,
    cursor: 'not-allowed',
  },
  btnIcon: {
    fontSize: '1.2rem',
  },
  spinner: {
    width: '16px',
    height: '16px',
    border: '2px solid transparent',
    borderTop: '2px solid white',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  error: {
    backgroundColor: '#fef2f2',
    color: '#dc2626',
    padding: '1rem 1.25rem',
    borderRadius: '12px',
    marginBottom: '1rem',
    border: '1px solid #fecaca',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.9rem',
    fontWeight: '500',
  },
  errorIcon: {
    fontSize: '1rem',
  },
  divider: {
    position: 'relative',
    textAlign: 'center',
    margin: '2rem 0',
  },
  dividerText: {
    backgroundColor: 'white',
    padding: '0 1rem',
    color: '#718096',
    fontSize: '0.875rem',
    position: 'relative',
    display: 'inline-block',
  },
  loginContainer: {
    textAlign: 'center',
  },
  loginLink: {
    color: '#667eea',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '0.95rem',
    padding: '0.75rem 1.5rem',
    border: '2px solid #667eea',
    borderRadius: '12px',
    display: 'inline-block',
    width: '100%',
    boxSizing: 'border-box',
    transition: 'all 0.2s ease',
  },
  terms: {
    marginTop: '2rem',
    paddingTop: '1.5rem',
    borderTop: '1px solid #e2e8f0',
    textAlign: 'center',
  },
  termsText: {
    color: '#718096',
    fontSize: '0.8rem',
    margin: 0,
    lineHeight: '1.4',
  },
  termsLink: {
    color: '#667eea',
    textDecoration: 'none',
    fontWeight: '500',
  },
};

// Add CSS for spinner animation
const spinnerStyles = `
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.type = 'text/css';
  styleSheet.innerText = spinnerStyles;
  document.head.appendChild(styleSheet);
}

export default Register;