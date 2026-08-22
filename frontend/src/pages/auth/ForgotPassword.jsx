import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }

    // For hackathon MVP: Mock acknowledgment without external email provider
    setSubmitted(true);
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.brandTitle}>Reset Password ✈️</h1>
          <p style={styles.subtitle}>
            Enter your account email and we will send you password reset instructions.
          </p>
        </div>

        {error && <div style={styles.errorBanner}>{error}</div>}

        {submitted ? (
          <div style={styles.successBox}>
            <div style={styles.successIcon}>✓</div>
            <h3 style={styles.successTitle}>Request Received</h3>
            <p style={styles.successText}>
              If an account with <strong>{email}</strong> exists, password reset instructions will be sent shortly.
            </p>
            <p style={styles.noteText}>
              (Note: For this hackathon demo, password reset email services are simulated).
            </p>
            <Link to="/login" style={styles.backButton}>
              Return to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGroup}>
              <label htmlFor="reset-email" style={styles.label}>
                Email Address
              </label>
              <input
                id="reset-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                style={styles.input}
                required
              />
            </div>

            <button type="submit" id="reset-submit-btn" style={styles.primaryButton}>
              Send Reset Link
            </button>
          </form>
        )}

        <div style={styles.footer}>
          <p style={styles.footerText}>
            Remember your password?{' '}
            <Link to="/login" style={styles.loginLink}>
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7F1E5',
    padding: '1.5rem',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  card: {
    width: '100%',
    maxWidth: '440px',
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    boxShadow: '0 10px 25px -5px rgba(15, 44, 89, 0.1), 0 8px 10px -6px rgba(15, 44, 89, 0.1)',
    padding: '2.5rem',
    boxSizing: 'border-box',
  },
  header: {
    textAlign: 'center',
    marginBottom: '1.75rem',
  },
  brandTitle: {
    color: '#0F2C59',
    fontSize: '1.75rem',
    fontWeight: 700,
    marginBottom: '0.5rem',
  },
  subtitle: {
    color: '#4B5563',
    fontSize: '0.95rem',
    lineHeight: 1.4,
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    color: '#991B1B',
    border: '1px solid #FCA5A5',
    borderRadius: '8px',
    padding: '0.75rem 1rem',
    fontSize: '0.9rem',
    marginBottom: '1.25rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  label: {
    fontSize: '0.875rem',
    fontWeight: 600,
    color: '#1F2937',
  },
  input: {
    width: '100%',
    padding: '0.75rem 0.9rem',
    border: '1.5px solid #D1D5DB',
    borderRadius: '8px',
    fontSize: '0.95rem',
    outline: 'none',
    boxSizing: 'border-box',
  },
  primaryButton: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.85rem',
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: '0.5rem',
  },
  successBox: {
    textAlign: 'center',
    padding: '1rem 0',
  },
  successIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    backgroundColor: '#D1FAE5',
    color: '#065F46',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
    fontWeight: 'bold',
    marginBottom: '1rem',
  },
  successTitle: {
    color: '#0F2C59',
    fontSize: '1.25rem',
    marginBottom: '0.5rem',
  },
  successText: {
    color: '#4B5563',
    fontSize: '0.95rem',
    lineHeight: 1.4,
    marginBottom: '0.5rem',
  },
  noteText: {
    color: '#6B7280',
    fontSize: '0.8rem',
    fontStyle: 'italic',
    marginBottom: '1.5rem',
  },
  backButton: {
    display: 'inline-block',
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    fontWeight: 600,
    textDecoration: 'none',
  },
  footer: {
    marginTop: '1.75rem',
    textAlign: 'center',
    borderTop: '1px solid #E5E7EB',
    paddingTop: '1.25rem',
  },
  footerText: {
    fontSize: '0.9rem',
    color: '#4B5563',
  },
  loginLink: {
    color: '#00A896',
    fontWeight: 600,
    textDecoration: 'none',
  },
};
