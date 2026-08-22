import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import TripCard from '../../components/trips/TripCard';
import tripService from '../../services/tripService';

export default function MyTrips() {
  const navigate = useNavigate();

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  // Delete modal state
  const [tripToDelete, setTripToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  const loadTrips = async () => {
    try {
      setLoading(true);
      const params = {};
      if (searchTerm.trim()) params.search = searchTerm.trim();
      if (selectedStatus !== 'ALL') params.status = selectedStatus;

      const data = await tripService.getTrips(params);
      setTrips(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching trips:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadTrips();
    }, 200);
    return () => clearTimeout(timer);
  }, [searchTerm, selectedStatus]);

  const handleEdit = (trip) => {
    navigate(`/trips/${trip.id}/edit`);
  };

  const handleDeletePrompt = (trip) => {
    setTripToDelete(trip);
    setDeleteError('');
  };

  const handleConfirmDelete = async () => {
    if (!tripToDelete) return;
    setDeleting(true);
    setDeleteError('');

    try {
      await tripService.deleteTrip(tripToDelete.id);
      setTrips((prev) => prev.filter((t) => t.id !== tripToDelete.id));
      setTripToDelete(null);
      setToastMessage('Trip successfully deleted.');
      setTimeout(() => setToastMessage(''), 3000);
    } catch (err) {
      console.error('Failed to delete trip:', err);
      setDeleteError('Failed to delete trip. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const statusOptions = [
    { label: 'All Trips', value: 'ALL' },
    { label: 'Planned', value: 'PLANNED' },
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Completed', value: 'COMPLETED' },
    { label: 'Cancelled', value: 'CANCELLED' },
  ];

  return (
    <div style={styles.page}>
      <Navbar onPlanNewTrip={() => navigate('/trips/new')} />

      <main style={styles.main}>
        {/* Header with Title & CTA */}
        <section style={styles.headerSection}>
          <div>
            <span style={styles.badge}>Itinerary Collection</span>
            <h1 style={styles.title}>My Trips 🗺️</h1>
            <p style={styles.subtitle}>
              Manage all your multi-city journeys, upcoming vacations, and completed travel logs.
            </p>
          </div>

          <button
            id="mytrips-plan-btn"
            onClick={() => navigate('/trips/new')}
            style={styles.primaryCta}
          >
            + Plan New Trip
          </button>
        </section>

        {toastMessage && <div style={styles.toast}>{toastMessage}</div>}

        {/* Filter and Search Bar */}
        <section style={styles.filterSection}>
          <div style={styles.searchBox}>
            <span style={styles.searchIcon}>🔍</span>
            <input
              type="text"
              id="trip-search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by trip name or keywords..."
              style={styles.searchInput}
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} style={styles.clearSearchBtn}>
                ✕
              </button>
            )}
          </div>

          <div style={styles.statusTabs}>
            {statusOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setSelectedStatus(opt.value)}
                style={{
                  ...styles.statusTab,
                  ...(selectedStatus === opt.value ? styles.activeStatusTab : {}),
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        {/* Trips Grid */}
        <section style={styles.gridSection}>
          {loading ? (
            <div style={styles.loadingBox}>
              <p>Loading your trips...</p>
            </div>
          ) : trips.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>🏖️</div>
              <h3 style={styles.emptyTitle}>
                {searchTerm || selectedStatus !== 'ALL'
                  ? 'No matching trips found'
                  : 'No trips created yet'}
              </h3>
              <p style={styles.emptyText}>
                {searchTerm || selectedStatus !== 'ALL'
                  ? 'Try adjusting your search keywords or status filter.'
                  : 'Start planning your next adventure and build custom multi-city itineraries.'}
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedStatus('ALL');
                  if (!searchTerm && selectedStatus === 'ALL') navigate('/trips/new');
                }}
                style={styles.emptyBtn}
              >
                {searchTerm || selectedStatus !== 'ALL' ? 'Reset Filters' : 'Plan Your First Trip'}
              </button>
            </div>
          ) : (
            <div style={styles.tripsGrid}>
              {trips.map((trip) => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  onEdit={handleEdit}
                  onDelete={handleDeletePrompt}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Delete Confirmation Modal */}
      {tripToDelete && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <div style={styles.modalIcon}>⚠️</div>
            <h3 style={styles.modalTitle}>Delete Trip</h3>
            <p style={styles.modalText}>
              Are you sure you want to delete <strong>"{tripToDelete.title}"</strong>?
              This action cannot be undone and will permanently remove this itinerary.
            </p>

            {deleteError && <div style={styles.errorBanner}>{deleteError}</div>}

            <div style={styles.modalActions}>
              <button
                type="button"
                onClick={() => setTripToDelete(null)}
                style={styles.cancelBtn}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                id="confirm-delete-btn"
                onClick={handleConfirmDelete}
                style={styles.deleteConfirmBtn}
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
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem 1.5rem 4rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  headerSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '2rem 2.5rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 4px 20px rgba(15, 44, 89, 0.06)',
    flexWrap: 'wrap',
    gap: '1.5rem',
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
    fontSize: '1.85rem',
    fontWeight: 800,
    margin: '0 0 0.5rem 0',
  },
  subtitle: {
    color: '#4B5563',
    fontSize: '0.95rem',
    lineHeight: 1.4,
    margin: 0,
  },
  primaryCta: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '10px',
    padding: '0.85rem 1.75rem',
    fontSize: '1rem',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(15, 44, 89, 0.2)',
  },
  toast: {
    backgroundColor: '#ECFDF5',
    color: '#065F46',
    border: '1px solid #A7F3D0',
    borderRadius: '8px',
    padding: '0.85rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 600,
  },
  filterSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '0.5rem 1rem',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
    border: '1.5px solid #E5E7EB',
  },
  searchIcon: {
    fontSize: '1.1rem',
    marginRight: '0.75rem',
    color: '#9CA3AF',
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    fontSize: '0.95rem',
    width: '100%',
    color: '#1F2937',
  },
  clearSearchBtn: {
    background: 'none',
    border: 'none',
    color: '#9CA3AF',
    cursor: 'pointer',
    fontSize: '1rem',
  },
  statusTabs: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },
  statusTab: {
    backgroundColor: '#FFFFFF',
    color: '#4B5563',
    border: '1px solid #E5E7EB',
    borderRadius: '8px',
    padding: '0.5rem 1rem',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  activeStatusTab: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    borderColor: '#00A896',
  },
  gridSection: {
    minHeight: '300px',
  },
  loadingBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    padding: '3.5rem',
    textAlign: 'center',
    color: '#6B7280',
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '3.5rem 2rem',
    textAlign: 'center',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
  },
  emptyIcon: {
    fontSize: '3rem',
    marginBottom: '1rem',
  },
  emptyTitle: {
    color: '#0F2C59',
    fontSize: '1.3rem',
    fontWeight: 700,
    marginBottom: '0.5rem',
  },
  emptyText: {
    color: '#6B7280',
    fontSize: '0.95rem',
    maxWidth: '450px',
    margin: '0 auto 1.5rem',
  },
  emptyBtn: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.75rem 1.5rem',
    fontSize: '0.95rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  tripsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '1.5rem',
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
  deleteConfirmBtn: {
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
