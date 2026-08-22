import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import tripService from '../../services/tripService';

export default function EditTrip() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    target_budget: '',
    cover_image_url: '',
    status: 'PLANNED',
  });

  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function loadTrip() {
      try {
        setInitialLoading(true);
        const trip = await tripService.getTripById(id);
        setFormData({
          title: trip.title || '',
          description: trip.description || '',
          start_date: trip.start_date || '',
          end_date: trip.end_date || '',
          target_budget: trip.target_budget || '',
          cover_image_url: trip.cover_image_url || '',
          status: trip.status || 'PLANNED',
        });
      } catch (err) {
        console.error('Error fetching trip:', err);
        setError('Could not load trip details. It may not exist or belongs to another user.');
      } finally {
        setInitialLoading(false);
      }
    }

    if (id) loadTrip();
  }, [id]);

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
    if (!formData.start_date || !formData.end_date) {
      setError('Both start and end dates are required.');
      return;
    }
    if (new Date(formData.end_date) < new Date(formData.start_date)) {
      setError('End date cannot be before start date.');
      return;
    }

    setSaving(true);
    try {
      await tripService.updateTrip(id, {
        title: formData.title.trim(),
        description: formData.description.trim(),
        start_date: formData.start_date,
        end_date: formData.end_date,
        target_budget: parseFloat(formData.target_budget) || 0.00,
        cover_image_url: formData.cover_image_url.trim() || null,
        status: formData.status,
      });

      setSuccess(true);
      setTimeout(() => {
        navigate('/trips', { replace: true });
      }, 700);
    } catch (err) {
      console.error('Update trip error:', err);
      const data = err.response?.data;
      if (data) {
        if (data.title) setError(Array.isArray(data.title) ? data.title[0] : data.title);
        else if (data.end_date) setError(Array.isArray(data.end_date) ? data.end_date[0] : data.end_date);
        else if (data.detail || data.message) setError(data.detail || data.message);
        else setError('Could not update trip. Please verify details.');
      } else {
        setError('Network error. Please try again.');
      }
    } finally {
      setSaving(false);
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
              <span style={styles.badge}>Edit Journey</span>
              <h1 style={styles.title}>Edit Trip Details ✏️</h1>
              <p style={styles.subtitle}>Update your trip name, dates, status, or notes.</p>
            </div>

            {error && <div style={styles.errorBanner}>{error}</div>}
            {success && (
              <div style={styles.successBanner}>
                ✓ Trip updated successfully! Returning to My Trips...
              </div>
            )}

            {initialLoading ? (
              <div style={styles.loadingBox}>
                <p>Loading trip details...</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={styles.form}>
                <div style={styles.formGroup}>
                  <label htmlFor="edit-trip-title" style={styles.label}>
                    Trip Name / Title *
                  </label>
                  <input
                    id="edit-trip-title"
                    name="title"
                    type="text"
                    value={formData.title}
                    onChange={handleChange}
                    style={styles.input}
                    disabled={saving}
                    required
                  />
                </div>

                <div style={styles.row}>
                  <div style={styles.formGroup}>
                    <label htmlFor="edit-trip-start-date" style={styles.label}>
                      Start Date *
                    </label>
                    <input
                      id="edit-trip-start-date"
                      name="start_date"
                      type="date"
                      value={formData.start_date}
                      onChange={handleChange}
                      style={styles.input}
                      disabled={saving}
                      required
                    />
                  </div>
                  <div style={styles.formGroup}>
                    <label htmlFor="edit-trip-end-date" style={styles.label}>
                      End Date *
                    </label>
                    <input
                      id="edit-trip-end-date"
                      name="end_date"
                      type="date"
                      value={formData.end_date}
                      onChange={handleChange}
                      style={styles.input}
                      disabled={saving}
                      required
                    />
                  </div>
                </div>

                <div style={styles.row}>
                  <div style={styles.formGroup}>
                    <label htmlFor="edit-trip-budget" style={styles.label}>
                      Target Budget ($ USD)
                    </label>
                    <input
                      id="edit-trip-budget"
                      name="target_budget"
                      type="number"
                      min="0"
                      step="50"
                      value={formData.target_budget}
                      onChange={handleChange}
                      style={styles.input}
                      disabled={saving}
                    />
                  </div>
                  <div style={styles.formGroup}>
                    <label htmlFor="edit-trip-status" style={styles.label}>
                      Trip Status
                    </label>
                    <select
                      id="edit-trip-status"
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      style={styles.input}
                      disabled={saving}
                    >
                      <option value="PLANNED">Planned</option>
                      <option value="ACTIVE">Active</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELLED">Cancelled</option>
                    </select>
                  </div>
                </div>

                <div style={styles.formGroup}>
                  <label htmlFor="edit-trip-cover" style={styles.label}>
                    Cover Photo URL
                  </label>
                  <input
                    id="edit-trip-cover"
                    name="cover_image_url"
                    type="url"
                    value={formData.cover_image_url}
                    onChange={handleChange}
                    placeholder="https://..."
                    style={styles.input}
                    disabled={saving}
                  />
                </div>

                <div style={styles.formGroup}>
                  <label htmlFor="edit-trip-desc" style={styles.label}>
                    Trip Description & Notes
                  </label>
                  <textarea
                    id="edit-trip-desc"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    style={{ ...styles.input, minHeight: '100px', resize: 'vertical' }}
                    disabled={saving}
                  />
                </div>

                <div style={styles.formActions}>
                  <button
                    type="button"
                    onClick={() => navigate('/trips')}
                    style={styles.cancelBtn}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    id="edit-trip-submit-btn"
                    style={{
                      ...styles.submitBtn,
                      opacity: saving ? 0.7 : 1,
                      cursor: saving ? 'not-allowed' : 'pointer',
                    }}
                    disabled={saving}
                  >
                    {saving ? 'Saving Changes...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            )}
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
    backgroundColor: '#FEF3C7',
    color: '#92400E',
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
  loadingBox: {
    padding: '2rem',
    textAlign: 'center',
    color: '#6B7280',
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
