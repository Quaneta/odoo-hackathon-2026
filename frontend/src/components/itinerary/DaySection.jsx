import React, { useState } from 'react';
import ActivityItem from './ActivityItem';
import AddActivityForm from './AddActivityForm';

export default function DaySection({
  tripId,
  stop,
  dayNumber,
  calendarDate,
  activities = [],
  onAddActivity,
  onUpdateActivity,
  onDeleteActivity,
  onReorderActivities,
  disabled,
}) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [activityToDelete, setActivityToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const formatDate = (dateObjOrStr) => {
    if (!dateObjOrStr) return '';
    try {
      const d = new Date(dateObjOrStr);
      return d.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return String(dateObjOrStr);
    }
  };

  const handleMoveUp = async (index) => {
    if (index <= 0 || disabled) return;
    const newItems = [...activities];
    const temp = newItems[index - 1];
    newItems[index - 1] = newItems[index];
    newItems[index] = temp;

    const itemIds = newItems.map((item) => item.id);
    await onReorderActivities(itemIds);
  };

  const handleMoveDown = async (index) => {
    if (index >= activities.length - 1 || disabled) return;
    const newItems = [...activities];
    const temp = newItems[index + 1];
    newItems[index + 1] = newItems[index];
    newItems[index] = temp;

    const itemIds = newItems.map((item) => item.id);
    await onReorderActivities(itemIds);
  };

  const handleDeleteConfirm = async () => {
    if (!activityToDelete) return;
    setDeleting(true);
    try {
      await onDeleteActivity(activityToDelete.id);
      setActivityToDelete(null);
    } catch (err) {
      console.error('Failed to delete activity:', err);
      alert('Could not remove activity. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const dayTotalCost = activities.reduce((sum, item) => sum + parseFloat(item.cost || 0), 0);
  const cityName = stop.destination_details?.name || 'City';

  return (
    <div style={styles.dayContainer}>
      {/* Day Header Bar */}
      <div style={styles.dayHeader}>
        <div style={styles.dayTitleGroup}>
          <span style={styles.dayBadge}>DAY {dayNumber}</span>
          {calendarDate && <span style={styles.dateLabel}>{formatDate(calendarDate)}</span>}
          <span style={styles.cityLocationBadge}>📍 {cityName}</span>
        </div>

        <div style={styles.dayHeaderRight}>
          <span style={styles.dayCostBadge}>
            💰 Subtotal: ${dayTotalCost.toFixed(2)}
          </span>
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            style={styles.addActBtn}
            disabled={disabled}
          >
            + Add Activity
          </button>
        </div>
      </div>

      {/* Activities List */}
      <div style={styles.activitiesCanvas}>
        {activities.length === 0 ? (
          <div style={styles.emptyDayBox}>
            <span style={styles.emptyDayText}>
              No activities scheduled for Day {dayNumber} in {cityName}.
            </span>
            <button
              type="button"
              onClick={() => setShowAddForm(true)}
              style={styles.inlineAddBtn}
              disabled={disabled}
            >
              + Schedule First Activity
            </button>
          </div>
        ) : (
          <div style={styles.activitiesList}>
            {activities.map((item, idx) => (
              <ActivityItem
                key={item.id}
                item={item}
                index={idx}
                totalItems={activities.length}
                isFirst={idx === 0}
                isLast={idx === activities.length - 1}
                onMoveUp={handleMoveUp}
                onMoveDown={handleMoveDown}
                onUpdateItem={onUpdateActivity}
                onDeleteItem={(act) => setActivityToDelete(act)}
                disabled={disabled}
              />
            ))}
          </div>
        )}
      </div>

      {/* Add Activity Modal */}
      {showAddForm && (
        <AddActivityForm
          isOpen={showAddForm}
          onClose={() => setShowAddForm(false)}
          tripId={tripId}
          stop={stop}
          initialDayNumber={dayNumber}
          onAddActivity={onAddActivity}
        />
      )}

      {/* Delete Activity Confirmation Modal */}
      {activityToDelete && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <div style={styles.modalIcon}>🗑️</div>
            <h3 style={styles.modalTitle}>Remove Activity</h3>
            <p style={styles.modalText}>
              Remove <strong>"{activityToDelete.display_name}"</strong> from your itinerary?
              If this was selected from curated attractions, it will remain available in Discovery.
            </p>

            <div style={styles.modalActions}>
              <button
                type="button"
                onClick={() => setActivityToDelete(null)}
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
  dayContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E5E7EB',
    boxShadow: '0 3px 12px rgba(15, 44, 89, 0.04)',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  },
  dayHeader: {
    backgroundColor: '#F8FAFC',
    borderBottom: '1px solid #E2E8F0',
    padding: '0.85rem 1.25rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '0.75rem',
  },
  dayTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
    flexWrap: 'wrap',
  },
  dayBadge: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    fontSize: '0.8rem',
    fontWeight: 800,
    padding: '0.25rem 0.65rem',
    borderRadius: '6px',
    letterSpacing: '0.04em',
  },
  dateLabel: {
    fontSize: '0.95rem',
    fontWeight: 700,
    color: '#1E293B',
  },
  cityLocationBadge: {
    fontSize: '0.82rem',
    fontWeight: 600,
    color: '#00A896',
    backgroundColor: '#F0FDFA',
    border: '1px solid #CCFBF1',
    padding: '0.15rem 0.5rem',
    borderRadius: '6px',
  },
  dayHeaderRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  dayCostBadge: {
    fontSize: '0.82rem',
    fontWeight: 700,
    color: '#047857',
    backgroundColor: '#ECFDF5',
    padding: '0.3rem 0.65rem',
    borderRadius: '6px',
  },
  addActBtn: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '6px',
    padding: '0.35rem 0.85rem',
    fontSize: '0.82rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
  activitiesCanvas: {
    padding: '1.25rem',
  },
  emptyDayBox: {
    padding: '1.75rem 1rem',
    textAlign: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: '8px',
    border: '1px dashed #D1D5DB',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.65rem',
  },
  emptyDayText: {
    color: '#6B7280',
    fontSize: '0.88rem',
  },
  inlineAddBtn: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '6px',
    padding: '0.4rem 1rem',
    fontSize: '0.82rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
  activitiesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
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
    maxWidth: '440px',
    width: '100%',
    padding: '2rem',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
  },
  modalIcon: {
    fontSize: '2.5rem',
    textAlign: 'center',
    marginBottom: '0.75rem',
  },
  modalTitle: {
    fontSize: '1.25rem',
    fontWeight: 800,
    color: '#0F2C59',
    margin: '0 0 0.5rem 0',
    textAlign: 'center',
  },
  modalText: {
    color: '#4B5563',
    fontSize: '0.9rem',
    lineHeight: 1.5,
    marginBottom: '1.5rem',
    textAlign: 'center',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'center',
    gap: '0.85rem',
  },
  cancelBtn: {
    backgroundColor: '#F3F4F6',
    border: '1px solid #D1D5DB',
    color: '#4B5563',
    borderRadius: '8px',
    padding: '0.6rem 1.25rem',
    fontSize: '0.88rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  confirmDeleteBtn: {
    backgroundColor: '#DC2626',
    border: 'none',
    color: '#FFFFFF',
    borderRadius: '8px',
    padding: '0.6rem 1.25rem',
    fontSize: '0.88rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
};
