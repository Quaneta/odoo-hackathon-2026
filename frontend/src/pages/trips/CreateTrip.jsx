import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import tripService from '../../services/tripService';

export default function CreateTrip() {
  const navigate = useNavigate();

  const location = useLocation();
  const suggestedDestination = location?.state?.suggestedDestination;

  const [formData, setFormData] = useState({
    title: suggestedDestination ? `Trip to ${suggestedDestination}` : '',
    description: '',
    start_date: '',
    end_date: '',
    target_budget: '',
    cover_image_url: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title.trim()) {
      setError('Trip name is required.');
      return;
    }
    if (!formData.start_date) {
      setError('Start date is required.');
      return;
    }
    if (!formData.end_date) {
      setError('End date is required.');
      return;
    }
    if (new Date(formData.end_date) < new Date(formData.start_date)) {
      setError('End date cannot be before start date.');
      return;
    }

    setLoading(true);
    try {
      const newTrip = await tripService.createTrip({
        title: formData.title.trim(),
        description: formData.description.trim(),
        start_date: formData.start_date,
        end_date: formData.end_date,
        target_budget: parseFloat(formData.target_budget) || 0.00,
        cover_image_url: formData.cover_image_url.trim() || null,
      });

      setSuccess(true);
      // Immediately progress user to Step 2: Choose Destinations & Build Itinerary
      setTimeout(() => {
        navigate(`/itinerary/${newTrip.id}`, { replace: true });
      }, 500);
    } catch (err) {
      console.error('Create trip error:', err);
      const data = err.response?.data;
      if (data) {
        if (data.title) setError(Array.isArray(data.title) ? data.title[0] : data.title);
        else if (data.end_date) setError(Array.isArray(data.end_date) ? data.end_date[0] : data.end_date);
        else if (data.detail || data.message) setError(data.detail || data.message);
        else setError('Could not save trip. Please check the entered data.');
      } else {
        setError('Network error. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <Navbar />

      <main style={styles.main}>
        <div style={styles.container}>
          <div style={styles.navHeader}>
            <Link to="/trips" style={styles.backLink}>
              ← Back to My Trips
            </Link>
          </div>

          <div style={styles.card}>
            <div style={styles.cardHeader}>
              <span style={styles.badge}>New Adventure</span>
              <h1 style={styles.title}>Plan a New Trip ✈️</h1>
              <p style={styles.subtitle}>
                Set up the foundations of your journey. You can add destinations, activities, and budget details later.
              </p>
            </div>

            {error && <div style={styles.errorBanner}>{error}</div>}
            {success && (
              <div style={styles.successBanner}>
                ✓ Trip created successfully! Redirecting to My Trips...
              </div>
            )}

            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGroup}>
                <label htmlFor="trip-title" style={styles.label}>
                  Trip Name / Title *
                </label>
                <input
                  id="trip-title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. 10-Day Japan Odyssey or European Summer Explorer"
                  style={styles.input}
                  disabled={loading}
                  autoFocus
                  required
                />
              </div>

              <div style={styles.row}>
                <div style={styles.formGroup}>
                  <label htmlFor="trip-start-date" style={styles.label}>
                    Start Date *
                  </label>
                  <input
                    id="trip-start-date"
                    name="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={handleChange}
                    style={styles.input}
                    disabled={loading}
                    required
                  />
                </div>
                <div style={styles.formGroup}>
                  <label htmlFor="trip-end-date" style={styles.label}>
                    End Date *
                  </label>
                  <input
                    id="trip-end-date"
                    name="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={handleChange}
                    style={styles.input}
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              <div style={styles.row}>
                <div style={styles.formGroup}>
                  <label htmlFor="trip-budget" style={styles.label}>
                    Target Budget ($ USD)
                  </label>
                  <input
                    id="trip-budget"
                    name="target_budget"
                    type="number"
                    min="0"
                    step="50"
                    value={formData.target_budget}
                    onChange={handleChange}
                    placeholder="e.g. 3500"
                    style={styles.input}
                    disabled={loading}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label htmlFor="trip-cover-image" style={styles.label}>
                    Cover Photo URL (optional)
                  </label>
                  <input
                    id="trip-cover-image"
                    name="cover_image_url"
                    type="url"
                    value={formData.cover_image_url}
                    onChange={handleChange}
                    placeholder="https://images.unsplash.com/..."
                    style={styles.input}
                    disabled={loading}
                  />
                </div>
              </div>

              <div style={styles.formGroup}>
                <label htmlFor="trip-description" style={styles.label}>
                  Trip Overview & Notes
                </label>
                <textarea
                  id="trip-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Share a brief overview, key milestones, or goals for this journey..."
                  style={{ ...styles.input, minHeight: '100px', resize: 'vertical' }}
                  disabled={loading}
                />
              </div>

              <div style={styles.formActions}>
                <button
                  type="button"
                  onClick={() => navigate('/trips')}
                  style={styles.cancelBtn}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="create-trip-submit-btn"
                  style={{
                    ...styles.submitBtn,
                    opacity: loading ? 0.7 : 1,
                    cursor: loading ? 'not-allowed' : 'pointer',
                  }}
                  disabled={loading}
                >
                  {loading ? 'Creating Trip...' : 'Create Trip'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#F7F1E5',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    color: '#1A1A1A',
  },
  main: {
    padding: '2.5rem 1.5rem 4rem',
  },
  container: {
    maxWidth: '720px',
    margin: '0 auto',
  },
  navHeader: {
    marginBottom: '1.25rem',
  },
  backLink: {
    color: '#00A896',
    textDecoration: 'none',
    fontWeight: 600,
    fontSize: '0.9rem',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '2.5rem',
    boxShadow: '0 4px 20px rgba(15, 44, 89, 0.08)',
  },
  cardHeader: {
    marginBottom: '2rem',
  },
  badge: {
    display: 'inline-block',
    backgroundColor: '#E0F2FE',
    color: '#0369A1',
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: 600,
    marginBottom: '0.5rem',
  },
  title: {
    color: '#0F2C59',
    fontSize: '1.75rem',
    fontWeight: 800,
    margin: '0 0 0.5rem 0',
  },
  subtitle: {
    color: '#6B7280',
    fontSize: '0.95rem',
    lineHeight: 1.4,
    margin: 0,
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
  successBanner: {
    backgroundColor: '#ECFDF5',
    color: '#065F46',
    border: '1px solid #A7F3D0',
    borderRadius: '8px',
    padding: '0.75rem 1rem',
    fontSize: '0.9rem',
    marginBottom: '1.25rem',
    fontWeight: 600,
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  row: {
    display: 'flex',
    gap: '1rem',
  },
  formGroup: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  label: {
    fontSize: '0.875rem',
    fontWeight: 600,
    color: '#374151',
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
  formActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.75rem',
    marginTop: '1rem',
    borderTop: '1px solid #F3F4F6',
    paddingTop: '1.25rem',
  },
  cancelBtn: {
    backgroundColor: '#F3F4F6',
    color: '#4B5563',
    border: 'none',
    borderRadius: '8px',
    padding: '0.75rem 1.5rem',
    fontSize: '0.95rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  submitBtn: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.75rem 1.75rem',
    fontSize: '0.95rem',
    fontWeight: 700,
    boxShadow: '0 2px 6px rgba(15, 44, 89, 0.2)',
  },
};
