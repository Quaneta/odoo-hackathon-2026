import React, { useState, useEffect } from 'react';
import tripService from '../../services/tripService';
import itineraryService from '../../services/itineraryService';

export default function AddActivityModal({
  activity,
  isOpen,
  onClose,
  onSuccess,
  preselectedTripId,
  preselectedStopId,
}) {
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState(preselectedTripId || '');
  const [stops, setStops] = useState([]);
  const [selectedStopId, setSelectedStopId] = useState(preselectedStopId || '');
  const [selectedDay, setSelectedDay] = useState(1);
  const [startTime, setStartTime] = useState('');
  const [notes, setNotes] = useState('');

  const [loadingTrips, setLoadingTrips] = useState(true);
  const [loadingStops, setLoadingStops] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [creatingStop, setCreatingStop] = useState(false);

  // Load user trips on modal open
  useEffect(() => {
    if (!isOpen) return;

    async function loadTrips() {
      try {
        setLoadingTrips(true);
        setError('');
        const data = await tripService.getTrips();
        const userTrips = Array.isArray(data) ? data : [];
        setTrips(userTrips);

        if (preselectedTripId) {
          setSelectedTripId(preselectedTripId);
        } else if (userTrips.length > 0) {
          setSelectedTripId(userTrips[0].id);
        }
      } catch (err) {
        console.error('Failed to load trips:', err);
        setError('Could not load your trips. Please make sure you are logged in.');
      } finally {
        setLoadingTrips(false);
      }
    }

    loadTrips();
  }, [isOpen, preselectedTripId]);

  // Load stops when selectedTripId changes
  useEffect(() => {
    if (!selectedTripId) {
      setStops([]);
      setSelectedStopId('');
      return;
    }

    async function loadStops() {
      try {
        setLoadingStops(true);
        setError('');
        const data = await itineraryService.getTripStops(selectedTripId);
        const tripStops = Array.isArray(data) ? data : [];
        setStops(tripStops);

        if (preselectedStopId && tripStops.some((s) => s.id === preselectedStopId)) {
          setSelectedStopId(preselectedStopId);
        } else if (activity?.destination) {
          // Auto-match stop by destination id
          const matchingStop = tripStops.find(
            (s) => s.destination === activity.destination || s.destination_details?.id === activity.destination
          );
          if (matchingStop) {
            setSelectedStopId(matchingStop.id);
          } else if (tripStops.length > 0) {
            setSelectedStopId(tripStops[0].id);
          } else {
            setSelectedStopId('');
          }
        } else if (tripStops.length > 0) {
          setSelectedStopId(tripStops[0].id);
        } else {
          setSelectedStopId('');
        }
      } catch (err) {
        console.error('Failed to load stops:', err);
      } finally {
        setLoadingStops(false);
      }
    }

    loadStops();
  }, [selectedTripId, activity, preselectedStopId]);

  if (!isOpen || !activity) return null;

  const currentStop = stops.find((s) => String(s.id) === String(selectedStopId));
  const maxDays = currentStop?.stay_days || 5;
  const dayOptions = Array.from({ length: maxDays }, (_, i) => i + 1);

  const handleCreateStopForDestination = async () => {
    if (!selectedTripId || !activity.destination) return;
    try {
      setCreatingStop(true);
      setError('');
      const newStop = await itineraryService.createTripStop(selectedTripId, {
        destination_id: activity.destination,
        stay_days: 3,
      });
      setStops((prev) => [...prev, newStop]);
      setSelectedStopId(newStop.id);
      setSelectedDay(1);
    } catch (err) {
      console.error('Failed to add stop to trip:', err);
      setError('Could not add city stop to this trip.');
    } finally {
      setCreatingStop(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedTripId) {
      setError('Please select a trip.');
      return;
    }
    if (!selectedStopId) {
      setError('Please select a city stop in this trip.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        activity_id: activity.id,
        day_number: parseInt(selectedDay, 10) || 1,
        notes: notes.trim(),
      };
      if (startTime) {
        payload.start_time = startTime;
      }

      const createdItem = await itineraryService.addActivityToStop(
        selectedTripId,
        selectedStopId,
        payload
      );

      setSuccessMsg(`✓ "${activity.name}" added to Day ${selectedDay}!`);
      setTimeout(() => {
        setSuccessMsg('');
        if (onSuccess) onSuccess(createdItem);
        onClose();
      }, 900);
    } catch (err) {
      console.error('Error adding activity:', err);
      const data = err.response?.data;
      if (data?.detail) setError(data.detail);
      else if (data?.activity_id) setError(Array.isArray(data.activity_id) ? data.activity_id[0] : data.activity_id);
      else setError('Failed to add activity to itinerary. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerIcon}>✈️</div>
          <div>
            <h2 style={styles.title}>Add to Itinerary</h2>
            <p style={styles.subtitle}>Select the trip, city stop, and day for this activity.</p>
          </div>
          <button onClick={onClose} style={styles.closeBtn}>
            ✕
          </button>
        </div>

        {/* Selected Activity Preview Card */}
        <div style={styles.activityBanner}>
          <div
            style={{
              ...styles.activityThumb,
              backgroundImage: activity.image_url
                ? `url(${activity.image_url})`
                : 'linear-gradient(135deg, #0F2C59 0%, #00A896 100%)',
            }}
          />
          <div style={styles.activityMeta}>
            <div style={styles.activityCategory}>{activity.category_display || activity.category}</div>
            <div style={styles.activityName}>{activity.name}</div>
            <div style={styles.activitySpecs}>
              📍 {activity.destination_name} • ⏱️ {activity.estimated_duration_minutes || 60}m • 💰{' '}
              {parseFloat(activity.estimated_cost || 0) === 0
                ? 'Free'
                : `$${parseFloat(activity.estimated_cost).toFixed(2)}`}
            </div>
          </div>
        </div>

        {error && <div style={styles.errorBanner}>{error}</div>}
        {successMsg && <div style={styles.successBanner}>{successMsg}</div>}

        {loadingTrips ? (
          <div style={styles.loadingBox}>Loading your trips...</div>
        ) : trips.length === 0 ? (
          <div style={styles.emptyTripsBox}>
            <p>You don't have any trips created yet.</p>
            <a href="/trips/new" style={styles.createTripBtn}>
              + Create a Trip First
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={styles.form}>
            {/* Step 1: Select Trip */}
            <div style={styles.formGroup}>
              <label htmlFor="select-trip" style={styles.label}>
                1. Select Trip *
              </label>
              <select
                id="select-trip"
                value={selectedTripId}
                onChange={(e) => setSelectedTripId(e.target.value)}
                style={styles.select}
                disabled={submitting}
                required
              >
                {trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.start_date} to {t.end_date})
                  </option>
                ))}
              </select>
            </div>

            {/* Step 2: Select or Create City Stop */}
            <div style={styles.formGroup}>
              <label htmlFor="select-stop" style={styles.label}>
                2. Select City Stop *
              </label>
              {loadingStops ? (
                <div style={styles.subtext}>Loading city stops...</div>
              ) : stops.length > 0 ? (
                <select
                  id="select-stop"
                  value={selectedStopId}
                  onChange={(e) => setSelectedStopId(e.target.value)}
                  style={styles.select}
                  disabled={submitting}
                  required
                >
                  {stops.map((s) => (
                    <option key={s.id} value={s.id}>
                      Stop {s.stop_order}: {s.destination_details?.name || 'City'} ({s.stay_days} {s.stay_days === 1 ? 'day' : 'days'})
                    </option>
                  ))}
                </select>
              ) : (
                <div style={styles.noStopBox}>
                  <p style={styles.noStopText}>
                    This trip has no city stops yet for <strong>{activity.destination_name}</strong>.
                  </p>
                  <button
                    type="button"
                    onClick={handleCreateStopForDestination}
                    style={styles.addStopBtn}
                    disabled={creatingStop || submitting}
                  >
                    {creatingStop ? 'Adding Stop...' : `+ Add ${activity.destination_name} as Stop`}
                  </button>
                </div>
              )}
            </div>

            {/* Step 3: Select Itinerary Day */}
            {selectedStopId && (
              <div style={styles.row}>
                <div style={styles.formGroup}>
                  <label htmlFor="select-day" style={styles.label}>
                    3. Select Day *
                  </label>
                  <select
                    id="select-day"
                    value={selectedDay}
                    onChange={(e) => setSelectedDay(e.target.value)}
                    style={styles.select}
                    disabled={submitting}
                  >
                    {dayOptions.map((d) => (
                      <option key={d} value={d}>
                        Day {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={styles.formGroup}>
                  <label htmlFor="select-time" style={styles.label}>
                    Start Time (Optional)
                  </label>
                  <input
                    id="select-time"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    style={styles.input}
                    disabled={submitting}
                  />
                </div>
              </div>
            )}

            {/* Step 4: Optional Notes */}
            <div style={styles.formGroup}>
              <label htmlFor="activity-notes" style={styles.label}>
                Notes / Reminders (Optional)
              </label>
              <input
                id="activity-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Buy fast-track tickets online"
                style={styles.input}
                disabled={submitting}
              />
            </div>

            {/* Modal Actions */}
            <div style={styles.actions}>
              <button
                type="button"
                onClick={onClose}
                style={styles.cancelBtn}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                id="confirm-add-activity-btn"
                style={{
                  ...styles.submitBtn,
                  opacity: submitting || !selectedStopId ? 0.6 : 1,
                  cursor: submitting || !selectedStopId ? 'not-allowed' : 'pointer',
                }}
                disabled={submitting || !selectedStopId}
              >
                {submitting ? 'Adding...' : 'Add Activity'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 44, 89, 0.6)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    padding: '1.5rem',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  modal: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    width: '100%',
    maxWidth: '520px',
    padding: '2rem',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
    boxSizing: 'border-box',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '1.25rem',
    position: 'relative',
  },
  headerIcon: {
    fontSize: '1.75rem',
  },
  title: {
    color: '#0F2C59',
    fontSize: '1.35rem',
    fontWeight: 700,
    margin: 0,
  },
  subtitle: {
    color: '#6B7280',
    fontSize: '0.85rem',
    margin: 0,
  },
  closeBtn: {
    position: 'absolute',
    right: 0,
    top: 0,
    background: 'none',
    border: 'none',
    fontSize: '1.2rem',
    color: '#9CA3AF',
    cursor: 'pointer',
  },
  activityBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    backgroundColor: '#F9FAFB',
    borderRadius: '12px',
    padding: '0.85rem',
    border: '1px solid #E5E7EB',
    marginBottom: '1.25rem',
  },
  activityThumb: {
    width: '64px',
    height: '64px',
    borderRadius: '8px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    flexShrink: 0,
  },
  activityMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.15rem',
    flex: 1,
  },
  activityCategory: {
    fontSize: '0.7rem',
    fontWeight: 700,
    color: '#00A896',
    textTransform: 'uppercase',
  },
  activityName: {
    fontSize: '0.95rem',
    fontWeight: 700,
    color: '#0F2C59',
    lineHeight: 1.2,
  },
  activitySpecs: {
    fontSize: '0.75rem',
    color: '#6B7280',
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    color: '#991B1B',
    border: '1px solid #FCA5A5',
    borderRadius: '8px',
    padding: '0.65rem 0.9rem',
    fontSize: '0.85rem',
    marginBottom: '1rem',
  },
  successBanner: {
    backgroundColor: '#ECFDF5',
    color: '#065F46',
    border: '1px solid #A7F3D0',
    borderRadius: '8px',
    padding: '0.65rem 0.9rem',
    fontSize: '0.85rem',
    marginBottom: '1rem',
    fontWeight: 600,
  },
  loadingBox: {
    padding: '2rem',
    textAlign: 'center',
    color: '#6B7280',
    fontSize: '0.9rem',
  },
  emptyTripsBox: {
    padding: '1.5rem',
    textAlign: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: '10px',
  },
  createTripBtn: {
    display: 'inline-block',
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    padding: '0.5rem 1rem',
    borderRadius: '6px',
    textDecoration: 'none',
    fontSize: '0.85rem',
    fontWeight: 600,
    marginTop: '0.75rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  row: {
    display: 'flex',
    gap: '0.75rem',
  },
  formGroup: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  label: {
    fontSize: '0.825rem',
    fontWeight: 600,
    color: '#374151',
  },
  subtext: {
    fontSize: '0.8rem',
    color: '#6B7280',
    fontStyle: 'italic',
  },
  select: {
    width: '100%',
    padding: '0.65rem 0.85rem',
    border: '1.5px solid #D1D5DB',
    borderRadius: '8px',
    fontSize: '0.9rem',
    backgroundColor: '#FFFFFF',
    color: '#1F2937',
    outline: 'none',
    boxSizing: 'border-box',
  },
  input: {
    width: '100%',
    padding: '0.65rem 0.85rem',
    border: '1.5px solid #D1D5DB',
    borderRadius: '8px',
    fontSize: '0.9rem',
    outline: 'none',
    boxSizing: 'border-box',
  },
  noStopBox: {
    backgroundColor: '#FFFBEB',
    border: '1px solid #FDE68A',
    borderRadius: '8px',
    padding: '0.85rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  noStopText: {
    fontSize: '0.825rem',
    color: '#92400E',
    margin: 0,
  },
  addStopBtn: {
    backgroundColor: '#F59E0B',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '6px',
    padding: '0.45rem 0.85rem',
    fontSize: '0.825rem',
    fontWeight: 700,
    cursor: 'pointer',
    alignSelf: 'flex-start',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.75rem',
    marginTop: '0.75rem',
    borderTop: '1px solid #F3F4F6',
    paddingTop: '1rem',
  },
  cancelBtn: {
    backgroundColor: '#F3F4F6',
    color: '#4B5563',
    border: 'none',
    borderRadius: '8px',
    padding: '0.65rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  submitBtn: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.65rem 1.5rem',
    fontSize: '0.9rem',
    fontWeight: 700,
  },
};
