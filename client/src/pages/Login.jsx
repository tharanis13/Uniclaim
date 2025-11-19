import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  
  const { login } = useAuth();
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

    try {
      await login(formData.email, formData.password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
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
          <h2 style={styles.title}>Welcome Back</h2>
          <p style={styles.subtitle}>Sign in to continue your claims journey</p>
        </div>
        
        {error && (
          <div style={styles.error}>
            <span style={styles.errorIcon}>⚠️</span>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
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
              placeholder="Enter your password"
            />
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
                Signing in...
              </>
            ) : (
              <>
                <span style={styles.btnIcon}>🔑</span>
                Sign In
              </>
            )}
          </button>
        </form>

        <div style={styles.divider}>
          <span style={styles.dividerText}>New to UniClaim?</span>
        </div>

        <div style={styles.signupContainer}>
          <Link to="/register" style={styles.signupLink}>
            Create an account
          </Link>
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
    background: 'rgba(255, 255, 255, 0.1)',
    bottom: '-30px',
    right: '-30px',
  },
  formContainer: {
    width: '100%',
    maxWidth: '600px', // WIDER: Increased from 440px to 600px
    padding: '3rem 3rem', // Increased horizontal padding
    backgroundColor: 'white',
    borderRadius: '20px',
    boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
    zIndex: 2,
    position: 'relative',
  },
  header: {
    textAlign: 'center',
    marginBottom: '2.5rem', // Slightly more space
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    marginBottom: '1.5rem', // More space
  },
  logoIcon: {
    fontSize: '2.5rem', // Larger icon
  },
  logoText: {
    fontSize: '1.75rem', // Larger text
    fontWeight: '700',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  title: {
    fontSize: '2rem', // Larger title
    fontWeight: '700',
    color: '#2d3748',
    margin: '0.5rem 0',
  },
  subtitle: {
    color: '#718096',
    fontSize: '1.1rem', // Larger subtitle
    margin: 0,
    lineHeight: '1.5',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem', // More space between form groups
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem', // More space between label and input
  },
  label: {
    fontSize: '1rem', // Larger label
    fontWeight: '600',
    color: '#4a5568',
    transition: 'all 0.2s ease',
    marginLeft: '0.25rem',
  },
  labelFocused: {
    color: '#667eea',
  },
  input: {
    padding: '1.25rem 1.5rem', // Larger padding for bigger inputs
    border: '2px solid #e2e8f0',
    borderRadius: '12px',
    fontSize: '1.1rem', // Larger font size
    transition: 'all 0.2s ease',
    backgroundColor: '#fafafa',
    outline: 'none',
    color: '#2d3748',
    fontFamily: 'inherit',
    width: '100%', // Ensure full width
  },
  inputFocused: {
    borderColor: '#667eea',
    backgroundColor: 'white',
    boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.1)',
  },
  submitBtn: {
    padding: '1.25rem 2rem', // Larger button
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '1.1rem', // Larger font
    fontWeight: '600',
    cursor: 'pointer',
    marginTop: '1rem',
    transition: 'all 0.3s ease',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.75rem', // More space between icon and text
    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
    fontFamily: 'inherit',
    width: '100%',
  },
  submitBtnLoading: {
    opacity: 0.8,
    cursor: 'not-allowed',
  },
  btnIcon: {
    fontSize: '1.3rem', // Larger icon
  },
  spinner: {
    width: '18px', // Slightly larger spinner
    height: '18px',
    border: '2px solid transparent',
    borderTop: '2px solid white',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  error: {
    backgroundColor: '#fef2f2',
    color: '#dc2626',
    padding: '1.25rem 1.5rem', // Larger error box
    borderRadius: '12px',
    marginBottom: '1.5rem', // More space
    border: '1px solid #fecaca',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem', // More space
    fontSize: '1rem', // Larger text
    fontWeight: '500',
  },
  errorIcon: {
    fontSize: '1.2rem', // Larger icon
  },
  divider: {
    position: 'relative',
    textAlign: 'center',
    margin: '2.5rem 0', // More space
  },
  dividerText: {
    backgroundColor: 'white',
    padding: '0 1.5rem', // More padding
    color: '#718096',
    fontSize: '1rem', // Larger text
    position: 'relative',
    display: 'inline-block',
  },
  signupContainer: {
    textAlign: 'center',
  },
  signupLink: {
    color: '#667eea',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '1.05rem', // Larger text
    padding: '1rem 2rem', // Larger button
    border: '2px solid #667eea',
    borderRadius: '12px',
    display: 'inline-block',
    width: '100%',
    boxSizing: 'border-box',
    transition: 'all 0.2s ease',
  },
};

// Add CSS for spinner animation
const spinnerStyles = `
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
`;

// Inject styles into document
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.type = 'text/css';
  styleSheet.innerText = spinnerStyles;
  document.head.appendChild(styleSheet);
}

export default Login;