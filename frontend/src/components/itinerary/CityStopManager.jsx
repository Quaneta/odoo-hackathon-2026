import React, { useState, useEffect } from 'react';
import CityStopCard from './CityStopCard';
import cityService from '../../services/cityService';

export default function CityStopManager({
  tripId,
  stops = [],
  onAddStop,
  onUpdateStopDays,
  onReorderStops,
  onDeleteStop,
  disabled,
}) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [destinations, setDestinations] = useState([]);
  const [loadingDestinations, setLoadingDestinations] = useState(false);

  // Add stop form state
  const [selectedDestId, setSelectedDestId] = useState('');
  const [stayDays, setStayDays] = useState(2);
  const [stopNotes, setStopNotes] = useState('');
  const [submittingAdd, setSubmittingAdd] = useState(false);
  const [addError, setAddError] = useState('');

  // Delete modal state
  const [stopToDelete, setStopToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function loadDestinations() {
      try {
        setLoadingDestinations(true);
        const data = await cityService.getCities();
        const dests = Array.isArray(data) ? data : data?.results || [];
        setDestinations(dests);
        if (dests.length > 0 && !selectedDestId) {
          setSelectedDestId(dests[0].id);
        }
      } catch (err) {
        console.error('Failed to load destinations:', err);
      } finally {
        setLoadingDestinations(false);
      }
    }

    if (showAddModal && destinations.length === 0) {
      loadDestinations();
    }
  }, [showAddModal, destinations.length, selectedDestId]);

  const handleMoveUp = async (index) => {
    if (index <= 0 || disabled) return;
    const newStops = [...stops];
    const temp = newStops[index - 1];
    newStops[index - 1] = newStops[index];
    newStops[index] = temp;

    const stopIds = newStops.map((s) => s.id);
    await onReorderStops(stopIds);
  };

  const handleMoveDown = async (index) => {
    if (index >= stops.length - 1 || disabled) return;
    const newStops = [...stops];
    const temp = newStops[index + 1];
    newStops[index + 1] = newStops[index];
    newStops[index] = temp;

    const stopIds = newStops.map((s) => s.id);
    await onReorderStops(stopIds);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!selectedDestId) {
      setAddError('Please select a destination.');
      return;
    }

    setSubmittingAdd(true);
    setAddError('');

    try {
      await onAddStop({
        destination_id: parseInt(selectedDestId, 10),
        stay_days: Math.max(1, parseInt(stayDays, 10) || 1),
        notes: stopNotes.trim(),
      });
      setShowAddModal(false);
      setStopNotes('');
      setStayDays(2);
    } catch (err) {
      console.error('Failed to add stop:', err);
      setAddError(err.response?.data?.error || 'Could not add city stop. Please try again.');
    } finally {
      setSubmittingAdd(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!stopToDelete) return;
    setDeleting(true);
    try {
      await onDeleteStop(stopToDelete.id);
      setStopToDelete(null);
    } catch (err) {
      console.error('Failed to delete stop:', err);
      alert('Failed to delete city stop. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={styles.managerSection}>
      {/* Section Header */}
      <div style={styles.headerRow}>
        <div>
          <h2 style={styles.sectionTitle}>City Stops & Route Sequence 📍</h2>
          <p style={styles.sectionSubtitle}>
            Configure stops, adjust days per city, and reorder your journey route. Dates automatically synchronize.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          style={styles.addStopBtn}
          disabled={disabled}
        >
          + Add City Stop
        </button>
      </div>

      {/* City Stops List */}
      {stops.length === 0 ? (
        <div style={styles.emptyCard}>
          <div style={styles.emptyIcon}>🗺️</div>
          <h3 style={styles.emptyTitle}>No city stops added yet</h3>
          <p style={styles.emptyText}>
            Add the first destination for your trip to start building your day-by-day itinerary.
          </p>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            style={styles.primaryAddBtn}
          >
            + Add First City Stop
          </button>
        </div>
      ) : (
        <div style={styles.stopsList}>
          {stops.map((stop, idx) => (
            <CityStopCard
              key={stop.id}
              stop={stop}
              index={idx}
              totalStops={stops.length}
              isFirst={idx === 0}
              isLast={idx === stops.length - 1}
              onMoveUp={handleMoveUp}
              onMoveDown={handleMoveDown}
              onUpdateDays={onUpdateStopDays}
              onDelete={(s) => setStopToDelete(s)}
              disabled={disabled}
            />
          ))}
        </div>
      )}

      {/* Add City Stop Modal */}
      {showAddModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <div style={styles.modalHeader}>
              <h3 style={styles.modalTitle}>Add City Stop</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                style={styles.closeBtn}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSubmit} style={styles.form}>
              {addError && <div style={styles.errorBox}>{addError}</div>}

              <div style={styles.field}>
                <label style={styles.label}>Destination City *</label>
                {loadingDestinations ? (
                  <div style={styles.loadingInput}>Loading destinations...</div>
                ) : (
                  <select
                    value={selectedDestId}
                    onChange={(e) => setSelectedDestId(e.target.value)}
                    style={styles.select}
                    required
                  >
                    {destinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}, {d.country} ({d.region})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Stay Duration (Days) *</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={stayDays}
                  onChange={(e) => setStayDays(e.target.value)}
                  style={styles.input}
                  required
                />
                <span style={styles.helperText}>
                  Calendar dates for this stop and subsequent cities will calculate automatically.
                </span>
              </div>

              <div style={styles.field}>
                <label style={styles.label}>Notes (Optional)</label>
                <textarea
                  value={stopNotes}
                  onChange={(e) => setStopNotes(e.target.value)}
                  placeholder="e.g. Hotel in old city center, transport preferences"
                  style={styles.textarea}
                  rows="2"
                />
              </div>

              <div style={styles.modalActions}>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  style={styles.cancelBtn}
                  disabled={submittingAdd}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={styles.submitBtn}
                  disabled={submittingAdd}
                >
                  {submittingAdd ? 'Adding...' : 'Add Stop'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Stop Modal */}
      {stopToDelete && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <div style={styles.modalIcon}>⚠️</div>
            <h3 style={styles.modalTitle}>Remove City Stop</h3>
            <p style={styles.modalText}>
              Are you sure you want to remove <strong>{stopToDelete.destination_details?.name || 'this city'}</strong> from your trip?
              Any scheduled activities for this stop will also be removed.
            </p>

            <div style={styles.modalActions}>
              <button
                type="button"
                onClick={() => setStopToDelete(null)}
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
                {deleting ? 'Removing...' : 'Confirm Remove'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  managerSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  sectionTitle: {
    color: '#0F2C59',
    fontSize: '1.35rem',
    fontWeight: 800,
    margin: '0 0 0.25rem 0',
  },
  sectionSubtitle: {
    color: '#6B7280',
    fontSize: '0.88rem',
    margin: 0,
  },
  addStopBtn: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.6rem 1.25rem',
    fontSize: '0.88rem',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(15, 44, 89, 0.15)',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '3rem 2rem',
    textAlign: 'center',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
    border: '2px dashed #E5E7EB',
  },
  emptyIcon: {
    fontSize: '2.5rem',
    marginBottom: '0.75rem',
  },
  emptyTitle: {
    color: '#0F2C59',
    fontSize: '1.2rem',
    fontWeight: 700,
    marginBottom: '0.5rem',
  },
  emptyText: {
    color: '#6B7280',
    fontSize: '0.9rem',
    maxWidth: '400px',
    margin: '0 auto 1.25rem',
  },
  primaryAddBtn: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.65rem 1.5rem',
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
  stopsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
  },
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
    maxWidth: '480px',
    width: '100%',
    padding: '2rem',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.25rem',
  },
  modalTitle: {
    fontSize: '1.3rem',
    fontWeight: 800,
    color: '#0F2C59',
    margin: 0,
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '1.2rem',
    color: '#9CA3AF',
    cursor: 'pointer',
  },
  modalIcon: {
    fontSize: '2.5rem',
    textAlign: 'center',
    marginBottom: '0.75rem',
  },
  modalText: {
    color: '#4B5563',
    fontSize: '0.95rem',
    lineHeight: 1.5,
    marginBottom: '1.5rem',
    textAlign: 'center',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.15rem',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: 700,
    color: '#374151',
  },
  select: {
    padding: '0.75rem',
    borderRadius: '8px',
    border: '1px solid #D1D5DB',
    fontSize: '0.95rem',
    backgroundColor: '#F9FAFB',
    outline: 'none',
  },
  input: {
    padding: '0.75rem',
    borderRadius: '8px',
    border: '1px solid #D1D5DB',
    fontSize: '0.95rem',
    backgroundColor: '#F9FAFB',
    outline: 'none',
  },
  textarea: {
    padding: '0.75rem',
    borderRadius: '8px',
    border: '1px solid #D1D5DB',
    fontSize: '0.95rem',
    backgroundColor: '#F9FAFB',
    fontFamily: 'inherit',
    resize: 'vertical',
    outline: 'none',
  },
  helperText: {
    fontSize: '0.78rem',
    color: '#6B7280',
  },
  loadingInput: {
    padding: '0.75rem',
    backgroundColor: '#F3F4F6',
    borderRadius: '8px',
    color: '#6B7280',
    fontSize: '0.9rem',
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
    color: '#DC2626',
    padding: '0.75rem',
    borderRadius: '8px',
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
    cursor: 'pointer',
  },
  confirmDeleteBtn: {
    backgroundColor: '#DC2626',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.65rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
};
