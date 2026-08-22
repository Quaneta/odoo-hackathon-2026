import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import tripService from '../../services/tripService';

export default function TripDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Delete modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    async function fetchTripDetails() {
      try {
        setLoading(true);
        setError('');
        const data = await tripService.getTripById(id);
        setTrip(data);
      } catch (err) {
        console.error('Error fetching trip details:', err);
        setError('Could not load trip details. It may not exist or you do not have permission to view it.');
      } finally {
        setLoading(false);
      }
    }

    if (id) fetchTripDetails();
  }, [id]);

  const handleDeleteConfirm = async () => {
    if (!trip) return;
    setDeleting(true);
    setDeleteError('');

    try {
      await tripService.deleteTrip(trip.id);
      navigate('/trips', { replace: true });
    } catch (err) {
      console.error('Error deleting trip:', err);
      setDeleteError('Failed to delete trip. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'TBD';
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateString;
    }
  };

  const calculateDays = (start, end) => {
    if (!start || !end) return null;
    const d1 = new Date(start);
    const d2 = new Date(end);
    const diffTime = Math.abs(d2 - d1);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const getStatusBadgeStyle = (status) => {
    switch (status?.toUpperCase()) {
      case 'PLANNED':
        return { backgroundColor: '#0F2C59', color: '#FFFFFF' };
      case 'ACTIVE':
        return { backgroundColor: '#00A896', color: '#FFFFFF' };
      case 'COMPLETED':
        return { backgroundColor: '#10B981', color: '#FFFFFF' };
      case 'CANCELLED':
        return { backgroundColor: '#EF4444', color: '#FFFFFF' };
      default:
        return { backgroundColor: '#6B7280', color: '#FFFFFF' };
    }
  };

  const tripDays = calculateDays(trip?.start_date, trip?.end_date);
  const targetBudget = parseFloat(trip?.target_budget || 0);
  const actualExpenses = parseFloat(trip?.total_actual_expenses || 0);
  const remainingBudget = Math.max(0, targetBudget - actualExpenses);

  return (
    <div style={styles.page}>
      <Navbar />

      <main style={styles.main}>
        <div style={styles.container}>
          {/* Top Breadcrumb Header */}
          <div style={styles.navHeader}>
            <Link to="/trips" style={styles.backLink}>
              ← Back to My Trips
            </Link>
          </div>

          {loading ? (
            <div style={styles.loadingBox}>
              <p>Loading journey details...</p>
            </div>
          ) : error ? (
            <div style={styles.errorBox}>
              <h3>Trip Not Found</h3>
              <p>{error}</p>
              <Link to="/trips" style={styles.primaryBtn}>
                Return to My Trips
              </Link>
            </div>
          ) : trip ? (
            <>
              {/* Hero Banner Header */}
              <div
                style={{
                  ...styles.heroBanner,
                  backgroundImage: trip.cover_image_url
                    ? `linear-gradient(to bottom, rgba(15,44,89,0.3), rgba(15,44,89,0.85)), url(${trip.cover_image_url})`
                    : 'linear-gradient(135deg, #0F2C59 0%, #00A896 100%)',
                }}
              >
                <div style={styles.heroContent}>
                  <div style={styles.heroBadges}>
                    <span style={{ ...styles.statusBadge, ...getStatusBadgeStyle(trip.status) }}>
                      {trip.status || 'PLANNED'}
                    </span>
                    {tripDays && (
                      <span style={styles.durationBadge}>
                        ⏱️ {tripDays} {tripDays === 1 ? 'Day' : 'Days'}
                      </span>
                    )}
                  </div>

                  <h1 style={styles.heroTitle}>{trip.title}</h1>

                  <div style={styles.heroDates}>
                    📅 {formatDate(trip.start_date)} — {formatDate(trip.end_date)}
                  </div>

                  <div style={styles.heroActions}>
                    <button
                      onClick={() => navigate(`/trips/${trip.id}/edit`)}
                      style={styles.editBtn}
                    >
                      ✏️ Edit Trip Details
                    </button>
                    <button
                      onClick={() => setShowDeleteModal(true)}
                      style={styles.deleteBtn}
                    >
                      🗑️ Delete Trip
                    </button>
                  </div>
                </div>
              </div>

              {/* Metric Quick-Stats Row */}
              <section style={styles.statsGrid}>
                <div style={styles.statCard}>
                  <span style={styles.statEmoji}>🎯</span>
                  <div>
                    <div style={styles.statValue}>${targetBudget.toLocaleString()}</div>
                    <div style={styles.statLabel}>Target Budget</div>
                  </div>
                </div>

                <div style={styles.statCard}>
                  <span style={styles.statEmoji}>💸</span>
                  <div>
                    <div style={styles.statValue}>${actualExpenses.toLocaleString()}</div>
                    <div style={styles.statLabel}>Spent / Actual</div>
                  </div>
                </div>

                <div style={styles.statCard}>
                  <span style={styles.statEmoji}>✨</span>
                  <div>
                    <div style={styles.statValue}>${remainingBudget.toLocaleString()}</div>
                    <div style={styles.statLabel}>Remaining Balance</div>
                  </div>
                </div>

                <div style={styles.statCard}>
                  <span style={styles.statEmoji}>📍</span>
                  <div>
                    <div style={styles.statValue}>{trip.stops_count || 0}</div>
                    <div style={styles.statLabel}>Itinerary Stops</div>
                  </div>
                </div>
              </section>

              {/* Main Content Layout */}
              <div style={styles.contentGrid}>
                {/* Description & Overview */}
                <div style={styles.card}>
                  <h3 style={styles.cardTitle}>Trip Overview & Notes</h3>
                  <p style={styles.cardText}>
                    {trip.description ? trip.description : 'No notes or description provided for this trip yet.'}
                  </p>
                </div>

                {/* Itinerary & Destination Explorer Quick Callout */}
                <div style={styles.card}>
                  <h3 style={styles.cardTitle}>Destinations & Itinerary</h3>
                  <p style={styles.cardText}>
                    Explore world cities or construct day-by-day itineraries to organize your schedule.
                  </p>
                  <div style={styles.ctaRow}>
                    <button
                      onClick={() => navigate('/discover')}
                      style={styles.secondaryBtn}
                    >
                      🌍 Discover Cities
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <div style={styles.modalIcon}>⚠️</div>
            <h3 style={styles.modalTitle}>Delete Trip</h3>
            <p style={styles.modalText}>
              Are you sure you want to delete <strong>"{trip?.title}"</strong>?
              This action cannot be undone.
            </p>

            {deleteError && <div style={styles.errorBanner}>{deleteError}</div>}

            <div style={styles.modalActions}>
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                style={styles.cancelBtn}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                style={styles.confirmDeleteBtn}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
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
    padding: '2rem 1.5rem 4rem',
  },
  container: {
    maxWidth: '1000px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  navHeader: {
    marginBottom: '0.5rem',
  },
  backLink: {
    color: '#00A896',
    textDecoration: 'none',
    fontWeight: 600,
    fontSize: '0.9rem',
  },
  loadingBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '4rem',
    textAlign: 'center',
    color: '#6B7280',
  },
  errorBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '4rem 2rem',
    textAlign: 'center',
    color: '#991B1B',
  },
  primaryBtn: {
    display: 'inline-block',
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    fontWeight: 600,
    textDecoration: 'none',
    marginTop: '1rem',
  },
  heroBanner: {
    borderRadius: '20px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    padding: '3rem 2.5rem',
    color: '#FFFFFF',
    boxShadow: '0 10px 30px rgba(15, 44, 89, 0.15)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
    minHeight: '260px',
  },
  heroContent: {
    maxWidth: '700px',
  },
  heroBadges: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '1rem',
  },
  statusBadge: {
    padding: '0.35rem 0.85rem',
    borderRadius: '6px',
    fontSize: '0.8rem',
    fontWeight: 700,
    letterSpacing: '0.04em',
  },
  durationBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    backdropFilter: 'blur(4px)',
    color: '#FFFFFF',
    padding: '0.35rem 0.85rem',
    borderRadius: '6px',
    fontSize: '0.8rem',
    fontWeight: 600,
  },
  heroTitle: {
    fontSize: '2.4rem',
    fontWeight: 800,
    margin: '0 0 0.5rem 0',
    lineHeight: 1.15,
  },
  heroDates: {
    fontSize: '1rem',
    fontWeight: 500,
    opacity: 0.95,
    marginBottom: '1.5rem',
  },
  heroActions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.85rem',
  },
  editBtn: {
    backgroundColor: '#FFFFFF',
    color: '#0F2C59',
    border: 'none',
    borderRadius: '8px',
    padding: '0.65rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  },
  deleteBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.65rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1.25rem',
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    padding: '1.35rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
  },
  statEmoji: {
    fontSize: '1.8rem',
  },
  statValue: {
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#0F2C59',
    lineHeight: 1.2,
  },
  statLabel: {
    fontSize: '0.8rem',
    color: '#6B7280',
    fontWeight: 500,
  },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '1.5rem',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '2rem',
    boxShadow: '0 4px 15px rgba(15, 44, 89, 0.05)',
  },
  cardTitle: {
    color: '#0F2C59',
    fontSize: '1.25rem',
    fontWeight: 700,
    margin: '0 0 0.85rem 0',
  },
  cardText: {
    color: '#4B5563',
    fontSize: '0.95rem',
    lineHeight: 1.5,
    margin: '0 0 1.25rem 0',
  },
  ctaRow: {
    display: 'flex',
    gap: '0.75rem',
  },
  secondaryBtn: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.65rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 44, 89, 0.5)',
    backdropFilter: 'blur(3px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    padding: '1.5rem',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    width: '100%',
    maxWidth: '440px',
    padding: '2rem',
    textAlign: 'center',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)',
  },
  modalIcon: {
    fontSize: '2.5rem',
    marginBottom: '0.75rem',
  },
  modalTitle: {
    color: '#0F2C59',
    fontSize: '1.35rem',
    fontWeight: 700,
    marginBottom: '0.5rem',
  },
  modalText: {
    color: '#4B5563',
    fontSize: '0.925rem',
    lineHeight: 1.4,
    marginBottom: '1.5rem',
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    color: '#991B1B',
    border: '1px solid #FCA5A5',
    borderRadius: '8px',
    padding: '0.65rem 1rem',
    fontSize: '0.85rem',
    marginBottom: '1rem',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'center',
    gap: '0.75rem',
  },
  cancelBtn: {
    backgroundColor: '#F3F4F6',
    color: '#4B5563',
    border: 'none',
    borderRadius: '8px',
    padding: '0.7rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  confirmDeleteBtn: {
    backgroundColor: '#DC2626',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.7rem 1.5rem',
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
};
