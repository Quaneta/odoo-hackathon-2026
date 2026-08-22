import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import ItineraryHeader from '../../components/itinerary/ItineraryHeader';
import CityStopManager from '../../components/itinerary/CityStopManager';
import ActivitySchedule from '../../components/itinerary/ActivitySchedule';
import itineraryService from '../../services/itineraryService';

export default function ItineraryBuilder() {
  const params = useParams();
  const tripId = params.tripId || params.id;
  const navigate = useNavigate();

  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 3500);
  };

  const fetchItineraryData = useCallback(async () => {
    if (!tripId) return;
    try {
      setLoading(true);
      setError('');
      const data = await itineraryService.getTripItinerary(tripId);
      setItinerary(data);
    } catch (err) {
      console.error('Failed to load trip itinerary:', err);
      setError(
        err.response?.data?.detail ||
          'Could not load itinerary. The trip might not exist or you do not have permission.'
      );
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    fetchItineraryData();
  }, [fetchItineraryData]);

  // --- STOP ACTIONS ---
  const handleAddStop = async (stopData) => {
    setSaving(true);
    try {
      await itineraryService.createTripStop(tripId, stopData);
      showToast('✓ City stop added! Calendar dates recalculated.');
      await fetchItineraryData();
    } catch (err) {
      console.error('Error adding city stop:', err);
      showToast('❌ Failed to add city stop.');
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStopDays = async (stopId, stayDays) => {
    setSaving(true);
    try {
      await itineraryService.updateTripStop(tripId, stopId, { stay_days: stayDays });
      showToast(`✓ City duration updated to ${stayDays} days. Dates recalculated.`);
      await fetchItineraryData();
    } catch (err) {
      console.error('Error updating stop days:', err);
      showToast('❌ Failed to update stay duration.');
    } finally {
      setSaving(false);
    }
  };

  const handleReorderStops = async (stopIds) => {
    setSaving(true);
    try {
      await itineraryService.reorderTripStops(tripId, stopIds);
      showToast('✓ City route reordered! Sequential dates updated.');
      await fetchItineraryData();
    } catch (err) {
      console.error('Error reordering stops:', err);
      showToast('❌ Failed to reorder stops.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStop = async (stopId) => {
    setSaving(true);
    try {
      await itineraryService.deleteTripStop(tripId, stopId);
      showToast('✓ City stop removed and dates re-indexed.');
      await fetchItineraryData();
    } catch (err) {
      console.error('Error deleting stop:', err);
      showToast('❌ Failed to delete city stop.');
    } finally {
      setSaving(false);
    }
  };

  // --- ACTIVITY ACTIONS ---
  const handleAddActivity = async (stopId, payload) => {
    setSaving(true);
    try {
      await itineraryService.addActivityToStop(tripId, stopId, payload);
      showToast('✓ Activity added to schedule!');
      await fetchItineraryData();
    } catch (err) {
      console.error('Error adding activity:', err);
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateActivity = async (itemId, payload) => {
    setSaving(true);
    try {
      await itineraryService.updateItineraryItem(itemId, payload);
      showToast('✓ Activity schedule updated!');
      await fetchItineraryData();
    } catch (err) {
      console.error('Error updating activity:', err);
      showToast('❌ Failed to update activity.');
      throw err;
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteActivity = async (itemId) => {
    setSaving(true);
    try {
      await itineraryService.removeActivityFromItinerary(itemId);
      showToast('✓ Activity removed from itinerary.');
      await fetchItineraryData();
    } catch (err) {
      console.error('Error deleting activity:', err);
      showToast('❌ Failed to remove activity.');
    } finally {
      setSaving(false);
    }
  };

  const handleReorderActivities = async (itemIds) => {
    setSaving(true);
    try {
      await itineraryService.reorderItineraryItems(itemIds);
      showToast('✓ Activity sequence updated!');
      await fetchItineraryData();
    } catch (err) {
      console.error('Error reordering activities:', err);
      showToast('❌ Failed to reorder activities.');
    } finally {
      setSaving(false);
    }
  };

  const stops = itinerary?.stops || [];

  return (
    <div style={styles.page}>
      <Navbar />

      <main style={styles.main}>
        <div style={styles.container}>
          {/* Toast Notification Banner */}
          {toast && <div style={styles.toast}>{toast}</div>}

          {loading ? (
            <div style={styles.loadingCard}>
              <div style={styles.spinner}>⏳</div>
              <p>Loading itinerary workspace...</p>
            </div>
          ) : error ? (
            <div style={styles.errorCard}>
              <h3>Unable to Load Itinerary</h3>
              <p>{error}</p>
              <Link to="/trips" style={styles.returnBtn}>
                ← Back to My Trips
              </Link>
            </div>
          ) : itinerary ? (
            <>
              {/* Top Hero / Header */}
              <ItineraryHeader
                itinerary={itinerary}
                loading={loading}
                onRefresh={fetchItineraryData}
              />

              {/* Workspace Layout */}
              <div style={styles.workspace}>
                {/* Level 1: City Stop Route Manager */}
                <section style={styles.sectionBlock}>
                  <CityStopManager
                    tripId={tripId}
                    stops={stops}
                    onAddStop={handleAddStop}
                    onUpdateStopDays={handleUpdateStopDays}
                    onReorderStops={handleReorderStops}
                    onDeleteStop={handleDeleteStop}
                    disabled={saving}
                  />
                </section>

                {/* Level 2: Day-by-Day Activity Schedule Canvas */}
                <section style={styles.sectionBlock}>
                  <ActivitySchedule
                    tripId={tripId}
                    stops={stops}
                    onAddActivity={handleAddActivity}
                    onUpdateActivity={handleUpdateActivity}
                    onDeleteActivity={handleDeleteActivity}
                    onReorderActivities={handleReorderActivities}
                    disabled={saving}
                  />
                </section>
              </div>
            </>
          ) : null}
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
    padding: '2rem 1.5rem 5rem',
  },
  container: {
    maxWidth: '1080px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  toast: {
    position: 'fixed',
    bottom: '2rem',
    right: '2rem',
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    padding: '0.85rem 1.35rem',
    borderRadius: '10px',
    boxShadow: '0 10px 25px rgba(15, 44, 89, 0.3)',
    fontWeight: 700,
    fontSize: '0.92rem',
    zIndex: 2000,
    borderLeft: '5px solid #00A896',
    animation: 'fadeIn 0.3s ease-in-out',
  },
  loadingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '4rem 2rem',
    textAlign: 'center',
    color: '#6B7280',
    boxShadow: '0 4px 15px rgba(0,0,0,0.04)',
  },
  spinner: {
    fontSize: '2.5rem',
    marginBottom: '1rem',
  },
  errorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '4rem 2rem',
    textAlign: 'center',
    color: '#991B1B',
    boxShadow: '0 4px 15px rgba(0,0,0,0.04)',
  },
  returnBtn: {
    display: 'inline-block',
    marginTop: '1.25rem',
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    padding: '0.65rem 1.25rem',
    borderRadius: '8px',
    fontWeight: 700,
    textDecoration: 'none',
  },
  workspace: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2.5rem',
  },
  sectionBlock: {
    backgroundColor: '#FFFFFF',
    borderRadius: '18px',
    padding: '2rem',
    boxShadow: '0 4px 20px rgba(15, 44, 89, 0.05)',
  },
};
