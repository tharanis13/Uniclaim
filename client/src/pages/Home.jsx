import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div style={styles.container}>
      {/* Hero Section - Same size but larger content */}
      <section style={styles.hero}>
        <div style={styles.heroBackground}>
          <div style={styles.heroShape1}></div>
          <div style={styles.heroShape2}></div>
        </div>
        
        <div style={styles.heroContent}>
          <div style={styles.badge}>
            <span style={styles.badgeIcon}>🎓</span>
            Campus Lost & Found
          </div>
          
          <h1 style={styles.title}>
            Find What You've
            <span style={styles.titleGradient}> Lost</span>
          </h1>
          
          <p style={styles.subtitle}>
            UniClaim connects students with their lost belongings through secure verification and smart matching. 
            Your campus community is here to help.
          </p>

          {/* Floating Cards - Made Larger */}
          <div style={styles.heroVisual}>
            <div style={styles.floatingCard}>
              <div style={styles.cardIcon}>📱</div>
              <div style={styles.cardText}>Easy Reporting</div>
            </div>
            <div style={styles.floatingCard}>
              <div style={styles.cardIcon}>🔒</div>
              <div style={styles.cardText}>Secure Verification</div>
            </div>
            <div style={styles.floatingCard}>
              <div style={styles.cardIcon}>⚡</div>
              <div style={styles.cardText}>Fast Matching</div>
            </div>
          </div>
          
          <div style={styles.actions}>
            {user ? (
              <div style={styles.userActions}>
                <h3 style={styles.welcomeBack}>Welcome back, {user.name || 'Student'}!</h3>
                <div style={styles.actionGrid}>
                  <Link to="/report-lost" style={styles.primaryBtn}>
                    <span style={styles.btnIcon}>🔍</span>
                    Report Lost Item
                  </Link>
                  <Link to="/report-found" style={styles.secondaryBtn}>
                    <span style={styles.btnIcon}>📝</span>
                    Report Found Item
                  </Link>
                  <Link to="/posts" style={styles.tertiaryBtn}>
                    <span style={styles.btnIcon}>📦</span>
                    Browse Items
                  </Link>
                </div>
              </div>
            ) : (
              <div style={styles.guestActions}>
                <Link to="/register" style={styles.primaryBtn}>
                  <span style={styles.btnIcon}>🚀</span>
                  Get Started Free
                </Link>
                <p style={styles.loginPrompt}>
                  Already have an account? 
                  <Link to="/login" style={styles.loginLink}> Login here</Link>
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section style={styles.features}>
        <div style={styles.featuresContainer}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>How UniClaim Works</h2>
            <p style={styles.sectionSubtitle}>
              Simple, secure, and efficient - get your belongings back in 4 easy steps
            </p>
          </div>
          
          <div style={styles.featureGrid}>
            <div style={styles.featureCard}>
              <div style={styles.featureNumber}>1</div>
              <div style={styles.featureIcon}>📝</div>
              <h3 style={styles.featureTitle}>Report</h3>
              <p style={styles.featureDescription}>
                Report lost or found items with detailed descriptions
              </p>
            </div>
            
            <div style={styles.featureCard}>
              <div style={styles.featureNumber}>2</div>
              <div style={styles.featureIcon}>🔍</div>
              <h3 style={styles.featureTitle}>Match</h3>
              <p style={styles.featureDescription}>
                Smart system matches reports based on location and description
              </p>
            </div>
            
            <div style={styles.featureCard}>
              <div style={styles.featureNumber}>3</div>
              <div style={styles.featureIcon}>✅</div>
              <h3 style={styles.featureTitle}>Verify</h3>
              <p style={styles.featureDescription}>
                Admin verification ensures secure handovers
              </p>
            </div>
            
            <div style={styles.featureCard}>
              <div style={styles.featureNumber}>4</div>
              <div style={styles.featureIcon}>💬</div>
              <h3 style={styles.featureTitle}>Connect</h3>
              <p style={styles.featureDescription}>
                Chat securely once verification is complete
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section style={styles.stats}>
        <div style={styles.statsContainer}>
          <div style={styles.stat}>
            <div style={styles.statNumber}>2</div>
            <div style={styles.statLabel}>Items Reunited</div>
          </div>
          <div style={styles.stat}>
            <div style={styles.statNumber}>24h</div>
            <div style={styles.statLabel}>Average Recovery</div>
          </div>
          <div style={styles.stat}>
            <div style={styles.statNumber}>98%</div>
            <div style={styles.statLabel}>Success Rate</div>
          </div>
          <div style={styles.stat}>
            <div style={styles.statNumber}>10</div>
            <div style={styles.statLabel}>Students Helped</div>
          </div>
        </div>
      </section>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    width: '100%',
  },
  
  // Hero Section - Same size but larger content
  hero: {
    minHeight: '90vh', // Keeping original large size
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    alignItems: 'center',
    padding: '2rem 1rem',
  },
  heroBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  heroShape1: {
    position: 'absolute',
    width: '400px',
    height: '400px',
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.1)',
    top: '-100px',
    left: '-100px',
  },
  heroShape2: {
    position: 'absolute',
    width: '300px',
    height: '300px',
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.05)',
    bottom: '-50px',
    right: '-50px',
  },
  heroContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    width: '100%',
    position: 'relative',
    zIndex: 2,
    textAlign: 'center',
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.75rem',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    color: 'white',
    padding: '1rem 1.5rem', // Larger padding
    borderRadius: '50px',
    fontSize: '1.1rem', // Larger font
    fontWeight: '700', // Bolder
    marginBottom: '3rem', // More space
    backdropFilter: 'blur(10px)',
  },
  badgeIcon: {
    fontSize: '1.3rem', // Larger icon
  },
  title: {
    fontSize: 'clamp(3rem, 6vw, 5rem)', // Much larger
    fontWeight: '900', // Bolder
    color: 'white',
    marginBottom: '2rem', // More space
    lineHeight: '1.1',
    letterSpacing: '-0.02em', // Better typography
  },
  titleGradient: {
    background: 'linear-gradient(45deg, #f093fb 0%, #f5576c 100%)',
    backgroundClip: 'text',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    display: 'block', // Make it stand out more
  },
  subtitle: {
    fontSize: 'clamp(1.2rem, 2.5vw, 1.6rem)', // Much larger
    color: 'rgba(255, 255, 255, 0.95)',
    maxWidth: '700px', // Wider
    margin: '0 auto 4rem', // More space
    lineHeight: '1.6',
    fontWeight: '400',
  },
  
  // Floating Cards - Made Much Larger
  heroVisual: {
    display: 'flex',
    justifyContent: 'center',
    gap: '3rem', // Larger gap
    flexWrap: 'wrap',
    marginBottom: '4rem', // More space
  },
  floatingCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)', // More visible
    padding: '2.5rem 2rem', // Much larger padding
    borderRadius: '20px', // Larger radius
    backdropFilter: 'blur(20px)', // Stronger blur
    border: '2px solid rgba(255, 255, 255, 0.4)', // Thicker border
    textAlign: 'center',
    minWidth: '200px', // Much wider
    minHeight: '180px', // Taller
    animation: 'float 3s ease-in-out infinite',
    boxShadow: '0 15px 40px rgba(0, 0, 0, 0.2)', // Larger shadow
    transition: 'all 0.3s ease',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardIcon: {
    fontSize: '4rem', // Much larger icons
    marginBottom: '1.5rem', // More space
  },
  cardText: {
    color: 'white',
    fontWeight: '700', // Bolder
    fontSize: '1.4rem', // Much larger font
  },
  
  // Actions - Made Larger
  actions: {
    marginBottom: '2rem',
  },
  userActions: {
    textAlign: 'center',
  },
  welcomeBack: {
    color: 'white',
    fontSize: '2rem', // Larger
    marginBottom: '3rem', // More space
    fontWeight: '700',
  },
  actionGrid: {
    display: 'flex',
    gap: '2rem', // Larger gap
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  guestActions: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '2rem', // Larger gap
  },
  primaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1rem', // Larger gap
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '1.5rem 3rem', // Much larger padding
    borderRadius: '15px', // Larger radius
    textDecoration: 'none',
    fontWeight: '800', // Bolder
    fontSize: '1.3rem', // Larger font
    transition: 'all 0.3s ease',
    boxShadow: '0 15px 35px rgba(231, 76, 60, 0.4)', // Larger shadow
    border: 'none',
    cursor: 'pointer',
  },
  secondaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1rem', // Larger gap
    backgroundColor: 'transparent',
    color: 'white',
    border: '3px solid rgba(255, 255, 255, 0.5)', // Thicker border
    padding: '1.5rem 3rem', // Much larger padding
    borderRadius: '15px', // Larger radius
    textDecoration: 'none',
    fontWeight: '800', // Bolder
    fontSize: '1.3rem', // Larger font
    transition: 'all 0.3s ease',
    backdropFilter: 'blur(10px)',
  },
  tertiaryBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1rem', // Larger gap
    backgroundColor: '#3498db',
    color: 'white',
    padding: '1.5rem 3rem', // Much larger padding
    borderRadius: '15px', // Larger radius
    textDecoration: 'none',
    fontWeight: '800', // Bolder
    fontSize: '1.3rem', // Larger font
    transition: 'all 0.3s ease',
    boxShadow: '0 15px 35px rgba(52, 152, 219, 0.4)', // Larger shadow
  },
  btnIcon: {
    fontSize: '1.6rem', // Larger icons
  },
  loginPrompt: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: '1.2rem', // Larger
    fontWeight: '500',
  },
  loginLink: {
    color: 'white',
    fontWeight: '700', // Bolder
    textDecoration: 'none',
    marginLeft: '0.5rem',
    fontSize: '1.2rem', // Larger
  },
  
  // Features Section (unchanged)
  features: {
    padding: '4rem 1rem',
    backgroundColor: '#f8fafc',
  },
  featuresContainer: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  sectionHeader: {
    textAlign: 'center',
    marginBottom: '3rem',
  },
  sectionTitle: {
    fontSize: '2rem',
    fontWeight: '800',
    color: '#2d3748',
    marginBottom: '1rem',
  },
  sectionSubtitle: {
    fontSize: '1.1rem',
    color: '#718096',
    maxWidth: '600px',
    margin: '0 auto',
    lineHeight: '1.6',
  },
  featureGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
  },
  featureCard: {
    backgroundColor: 'white',
    padding: '1.5rem 1rem',
    borderRadius: '12px',
    textAlign: 'center',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
    border: '1px solid #858686ff',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    position: 'relative',
    minHeight: '180px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureNumber: {
    position: 'absolute',
    top: '-12px',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '30px',
    height: '30px',
    backgroundColor: '#667eea',
    color: 'white',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '800',
    fontSize: '0.9rem',
  },
  featureIcon: {
    fontSize: '2rem',
    marginBottom: '0.75rem',
  },
  featureTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#2d3748',
    marginBottom: '0.5rem',
  },
  featureDescription: {
    color: '#718096',
    lineHeight: '1.4',
    fontSize: '0.85rem',
  },
  
  // Stats Section (unchanged)
  stats: {
    padding: '3rem 1rem',
    backgroundColor: 'white',
  },
  statsContainer: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
    gap: '1.5rem',
    textAlign: 'center',
  },
  stat: {
    padding: '1.5rem 1rem',
  },
  statNumber: {
    fontSize: '2rem',
    fontWeight: '800',
    color: '#667eea',
    marginBottom: '0.5rem',
  },
  statLabel: {
    fontSize: '0.9rem',
    color: '#718096',
    fontWeight: '600',
  },
};

// Add floating animation
const floatingAnimation = `
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-15px); } // Larger float for bigger cards
}
`;

// Inject styles
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement('style');
  styleSheet.type = 'text/css';
  styleSheet.innerText = floatingAnimation;
  document.head.appendChild(styleSheet);
}

export default Home;