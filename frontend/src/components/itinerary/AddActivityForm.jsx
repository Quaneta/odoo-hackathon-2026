import React, { useState, useEffect } from 'react';
import activityService from '../../services/activityService';

export default function AddActivityForm({
  isOpen,
  onClose,
  tripId,
  stop,
  initialDayNumber = 1,
  onAddActivity,
}) {
  const [activeTab, setActiveTab] = useState('curated'); // 'curated' | 'custom'
  const [curatedActivities, setCuratedActivities] = useState([]);
  const [loadingCurated, setLoadingCurated] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Selected curated activity
  const [selectedActivity, setSelectedActivity] = useState(null);

  // Common & custom fields
  const [dayNumber, setDayNumber] = useState(initialDayNumber);
  const [startTime, setStartTime] = useState('10:00');
  const [durationMinutes, setDurationMinutes] = useState(120);
  const [cost, setCost] = useState(30);
  const [notes, setNotes] = useState('');

  // Custom activity specific fields
  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState('SIGHTSEEING');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setDayNumber(initialDayNumber);
  }, [initialDayNumber, isOpen]);

  // Load curated activities for this destination
  useEffect(() => {
    if (!isOpen || !stop) return;

    async function loadCurated() {
      try {
        setLoadingCurated(true);
        const cityCodeOrName =
          stop.destination_details?.city_code ||
          stop.destination_details?.name ||
          '';
        const params = cityCodeOrName ? { destination: cityCodeOrName } : {};
        const data = await activityService.getActivities(params);
        const list = Array.isArray(data) ? data : data?.results || [];
        setCuratedActivities(list);
      } catch (err) {
        console.error('Failed to load destination activities:', err);
      } finally {
        setLoadingCurated(false);
      }
    }

    loadCurated();
  }, [isOpen, stop]);

  if (!isOpen || !stop) return null;

  const handleSelectCurated = (act) => {
    setSelectedActivity(act);
    setDurationMinutes(act.estimated_duration_minutes || 60);
    setCost(act.estimated_cost !== undefined ? act.estimated_cost : 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (activeTab === 'curated' && !selectedActivity) {
      setError('Please select an activity from the curated list or switch to Custom Activity.');
      return;
    }

    if (activeTab === 'custom' && !customName.trim()) {
      setError('Please enter a name for your custom activity.');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        day_number: parseInt(dayNumber, 10) || 1,
        start_time: startTime ? `${startTime}:00` : null,
        duration_minutes: parseInt(durationMinutes, 10) || 60,
        cost: parseFloat(cost) || 0.0,
        notes: notes.trim(),
      };

      if (activeTab === 'curated' && selectedActivity) {
        payload.activity_id = selectedActivity.id;
      } else {
        payload.custom_name = customName.trim();
        payload.category = customCategory;
      }

      await onAddActivity(stop.id, payload);
      onClose();
      // Reset form
      setSelectedActivity(null);
      setCustomName('');
      setNotes('');
    } catch (err) {
      console.error('Failed to add activity:', err);
      setError(
        err.response?.data?.error ||
          err.response?.data?.detail ||
          'Failed to add activity to itinerary. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const filteredCurated = curatedActivities.filter((act) =>
    act.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    act.category?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const cityName = stop.destination_details?.name || 'City';
  const maxDays = stop.stay_days || 1;

  return (
    <div style={styles.modalOverlay}>
      <div style={styles.modalCard}>
        {/* Modal Header */}
        <div style={styles.modalHeader}>
          <div>
            <h3 style={styles.modalTitle}>Add Activity in {cityName}</h3>
            <p style={styles.modalSubtitle}>
              Stop #{stop.stop_order} • Day {dayNumber} of {maxDays}
            </p>
          </div>
          <button type="button" onClick={onClose} style={styles.closeBtn}>
            ✕
          </button>
        </div>

        {/* Tab Switcher */}
        <div style={styles.tabBar}>
          <button
            type="button"
            onClick={() => {
              setActiveTab('curated');
              setError('');
            }}
            style={{
              ...styles.tabBtn,
              borderBottomColor: activeTab === 'curated' ? '#00A896' : 'transparent',
              color: activeTab === 'curated' ? '#0F2C59' : '#6B7280',
              fontWeight: activeTab === 'curated' ? 800 : 600,
            }}
          >
            🏛️ Curated Attractions
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('custom');
              setError('');
            }}
            style={{
              ...styles.tabBtn,
              borderBottomColor: activeTab === 'custom' ? '#00A896' : 'transparent',
              color: activeTab === 'custom' ? '#0F2C59' : '#6B7280',
              fontWeight: activeTab === 'custom' ? 800 : 600,
            }}
          >
            ✨ Custom Activity
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {error && <div style={styles.errorBox}>{error}</div>}

          {/* TAB 1: CURATED ACTIVITIES */}
          {activeTab === 'curated' && (
            <div style={styles.curatedSection}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search activities in ${cityName}...`}
                style={styles.searchInput}
              />

              <div style={styles.curatedList}>
                {loadingCurated ? (
                  <div style={styles.loadingBox}>Loading attractions in {cityName}...</div>
                ) : filteredCurated.length === 0 ? (
                  <div style={styles.emptyNotice}>
                    No curated attractions matched your search. Switch to "Custom Activity" to create your own!
                  </div>
                ) : (
                  filteredCurated.map((act) => {
                    const isSelected = selectedActivity?.id === act.id;
                    return (
                      <div
                        key={act.id}
                        onClick={() => handleSelectCurated(act)}
                        style={{
                          ...styles.curatedCard,
                          borderColor: isSelected ? '#00A896' : '#E5E7EB',
                          backgroundColor: isSelected ? '#F0FDFA' : '#FFFFFF',
                        }}
                      >
                        <div style={styles.curatedCardInfo}>
                          <div style={styles.curatedName}>{act.name}</div>
                          <div style={styles.curatedMeta}>
                            <span>🏷️ {act.category}</span>
                            <span>⏱️ {act.estimated_duration_minutes}m</span>
                            <span>💰 ${parseFloat(act.estimated_cost || 0).toFixed(2)}</span>
                            {act.rating && <span>⭐ {act.rating}</span>}
                          </div>
                        </div>
                        <button
                          type="button"
                          style={{
                            ...styles.selectBadge,
                            backgroundColor: isSelected ? '#00A896' : '#F3F4F6',
                            color: isSelected ? '#FFFFFF' : '#374151',
                          }}
                        >
                          {isSelected ? '✓ Selected' : 'Select'}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 2: CUSTOM ACTIVITY */}
          {activeTab === 'custom' && (
            <div style={styles.customSection}>
              <div style={styles.field}>
                <label style={styles.label}>Custom Activity Name *</label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Sunset Boat Cruise, Cooking Class, Coffee Break"
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Category</label>
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  style={styles.select}
                >
                  <option value="SIGHTSEEING">🏛️ Sightseeing</option>
                  <option value="FOOD">🍽️ Food & Dining</option>
                  <option value="ADVENTURE">🧗 Adventure</option>
                  <option value="CULTURE">🎨 Culture & Arts</option>
                  <option value="SHOPPING">🛍️ Shopping</option>
                  <option value="RELAXATION">☕ Relaxation</option>
                  <option value="TRANSIT">🚆 Transit / Travel</option>
                  <option value="OTHER">🎯 Other</option>
                </select>
              </div>
            </div>
          )}

          {/* SCHEDULE & TIME DETAILS (Shared by both) */}
          <div style={styles.scheduleDetails}>
            <div style={styles.gridRow}>
              <div style={styles.field}>
                <label style={styles.label}>Day Number</label>
                <select
                  value={dayNumber}
                  onChange={(e) => setDayNumber(e.target.value)}
                  style={styles.select}
                >
                  {Array.from({ length: maxDays }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      Day {d}
                    </option>
                  ))}
                </select>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Start Time</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  style={styles.input}
                />
              </div>
            </div>

            <div style={styles.gridRow}>
              <div style={styles.field}>
                <label style={styles.label}>Duration (Mins)</label>
                <input
                  type="number"
                  min="5"
                  step="5"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Estimated Cost ($ / ₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  style={styles.input}
                  required
                />
              </div>
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Notes & Booking Info (Optional)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Reservation under Alice, tickets on phone"
                style={styles.input}
              />
            </div>
          </div>

          {/* Modal Action Buttons */}
          <div style={styles.modalActions}>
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
              style={styles.submitBtn}
              disabled={submitting}
            >
              {submitting ? 'Adding...' : '+ Add to Itinerary'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 44, 89, 0.65)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '1rem',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    maxWidth: '560px',
    width: '100%',
    maxHeight: '90vh',
    overflowY: 'auto',
    padding: '2rem',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
  },
  modalTitle: {
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#0F2C59',
    margin: '0 0 0.25rem 0',
  },
  modalSubtitle: {
    fontSize: '0.85rem',
    color: '#6B7280',
    margin: 0,
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '1.2rem',
    color: '#9CA3AF',
    cursor: 'pointer',
  },
  tabBar: {
    display: 'flex',
    borderBottom: '2px solid #E5E7EB',
    marginBottom: '1.25rem',
  },
  tabBtn: {
    flex: 1,
    padding: '0.75rem',
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '3px solid transparent',
    fontSize: '0.9rem',
    cursor: 'pointer',
    marginBottom: '-2px',
    transition: 'all 0.2s',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  curatedSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  searchInput: {
    padding: '0.65rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid #D1D5DB',
    fontSize: '0.9rem',
    backgroundColor: '#F9FAFB',
    outline: 'none',
  },
  curatedList: {
    maxHeight: '180px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    border: '1px solid #E5E7EB',
    borderRadius: '8px',
    padding: '0.5rem',
  },
  curatedCard: {
    padding: '0.65rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid #E5E7EB',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: 'pointer',
    transition: 'all 0.15s',
  },
  curatedCardInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
  },
  curatedName: {
    fontSize: '0.9rem',
    fontWeight: 700,
    color: '#1F2937',
  },
  curatedMeta: {
    display: 'flex',
    gap: '0.5rem',
    fontSize: '0.75rem',
    color: '#6B7280',
  },
  selectBadge: {
    fontSize: '0.75rem',
    fontWeight: 700,
    padding: '0.3rem 0.65rem',
    borderRadius: '6px',
    border: 'none',
  },
  loadingBox: {
    padding: '1.5rem',
    textAlign: 'center',
    color: '#6B7280',
    fontSize: '0.85rem',
  },
  emptyNotice: {
    padding: '1.25rem',
    textAlign: 'center',
    color: '#6B7280',
    fontSize: '0.85rem',
  },
  customSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
  },
  scheduleDetails: {
    backgroundColor: '#F9FAFB',
    borderRadius: '10px',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
    border: '1px solid #E5E7EB',
  },
  gridRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.85rem',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.3rem',
  },
  label: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: '#374151',
    textTransform: 'uppercase',
  },
  input: {
    padding: '0.6rem 0.75rem',
    borderRadius: '6px',
    border: '1px solid #D1D5DB',
    fontSize: '0.9rem',
    backgroundColor: '#FFFFFF',
    outline: 'none',
  },
  select: {
    padding: '0.6rem 0.75rem',
    borderRadius: '6px',
    border: '1px solid #D1D5DB',
    fontSize: '0.9rem',
    backgroundColor: '#FFFFFF',
    outline: 'none',
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
    color: '#DC2626',
    padding: '0.65rem',
    borderRadius: '6px',
    fontSize: '0.85rem',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.85rem',
    marginTop: '0.5rem',
  },
  cancelBtn: {
    backgroundColor: '#F3F4F6',
    border: '1px solid #D1D5DB',
    color: '#4B5563',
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
    cursor: 'pointer',
  },
};
