import React, { useState } from 'react';
import ActivityTimeEditor from './ActivityTimeEditor';

export default function ActivityItem({
  item,
  index,
  totalItems,
  onMoveUp,
  onMoveDown,
  onUpdateItem,
  onDeleteItem,
  isFirst,
  isLast,
  disabled,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const calculateEndTime = (start, duration) => {
    if (!start) return null;
    try {
      const [hours, minutes] = start.split(':').map(Number);
      const totalMinutes = hours * 60 + minutes + parseInt(duration || 0, 10);
      const endHours = Math.floor(totalMinutes / 60) % 24;
      const endMins = totalMinutes % 60;
      return `${String(endHours).padStart(2, '0')}:${String(endMins).padStart(2, '0')}`;
    } catch {
      return null;
    }
  };

  const getCategoryIcon = (category) => {
    switch (category?.toUpperCase()) {
      case 'SIGHTSEEING':
        return '🏛️';
      case 'FOOD':
      case 'FOOD & DINING':
      case 'DINING':
        return '🍽️';
      case 'ADVENTURE':
        return '🧗';
      case 'CULTURE':
        return '🎨';
      case 'SHOPPING':
        return '🛍️';
      case 'RELAXATION':
        return '☕';
      case 'TRANSIT':
        return '🚆';
      case 'LODGING':
        return '🏨';
      default:
        return '🎯';
    }
  };

  const handleToggleCompleted = async () => {
    if (disabled) return;
    try {
      await onUpdateItem(item.id, { is_completed: !item.is_completed });
    } catch (err) {
      console.error('Failed to toggle completed status:', err);
    }
  };

  const handleSaveEdit = async (itemId, updatedData) => {
    setSaving(true);
    try {
      await onUpdateItem(itemId, updatedData);
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to save activity updates:', err);
      alert('Failed to update activity. Please check input values.');
    } finally {
      setSaving(false);
    }
  };

  const startTimeFormatted = item.start_time ? item.start_time.slice(0, 5) : null;
  const endTimeFormatted = calculateEndTime(startTimeFormatted, item.duration_minutes);
  const durationDisplay =
    item.duration_minutes >= 60
      ? `${(item.duration_minutes / 60).toFixed(item.duration_minutes % 60 === 0 ? 0 : 1)}h`
      : `${item.duration_minutes}m`;

  if (isEditing) {
    return (
      <ActivityTimeEditor
        item={item}
        onSave={handleSaveEdit}
        onCancel={() => setIsEditing(false)}
        saving={saving}
      />
    );
  }

  return (
    <div
      style={{
        ...styles.card,
        opacity: item.is_completed ? 0.75 : 1,
        borderLeftColor: item.is_completed ? '#10B981' : '#00A896',
      }}
    >
      {/* Reorder Arrows */}
      <div style={styles.reorderCol}>
        <button
          type="button"
          onClick={() => onMoveUp(index)}
          disabled={isFirst || disabled}
          style={{
            ...styles.arrowBtn,
            opacity: isFirst || disabled ? 0.3 : 1,
            cursor: isFirst || disabled ? 'not-allowed' : 'pointer',
          }}
          title="Move activity earlier"
        >
          ▲
        </button>
        <button
          type="button"
          onClick={() => onMoveDown(index)}
          disabled={isLast || disabled}
          style={{
            ...styles.arrowBtn,
            opacity: isLast || disabled ? 0.3 : 1,
            cursor: isLast || disabled ? 'not-allowed' : 'pointer',
          }}
          title="Move activity later"
        >
          ▼
        </button>
      </div>

      {/* Completion Checkbox */}
      <input
        type="checkbox"
        checked={item.is_completed}
        onChange={handleToggleCompleted}
        disabled={disabled}
        style={styles.checkbox}
        title={item.is_completed ? 'Mark as pending' : 'Mark as completed'}
      />

      {/* Time Slot Badge */}
      <div style={styles.timeSlot}>
        {startTimeFormatted ? (
          <>
            <span style={styles.timeStart}>{startTimeFormatted}</span>
            {endTimeFormatted && <span style={styles.timeEnd}>→ {endTimeFormatted}</span>}
          </>
        ) : (
          <span style={styles.noTimeBadge}>Anytime</span>
        )}
      </div>

      {/* Main Info */}
      <div style={styles.detailsCol}>
        <div style={styles.titleRow}>
          <span style={styles.categoryIcon}>{getCategoryIcon(item.category)}</span>
          <span
            style={{
              ...styles.itemName,
              textDecoration: item.is_completed ? 'line-through' : 'none',
            }}
          >
            {item.display_name}
          </span>
          {item.custom_name && !item.activity && (
            <span style={styles.customBadge}>Custom</span>
          )}
        </div>

        <div style={styles.metaRow}>
          <span style={styles.metaBadge}>🏷️ {item.category || 'Sightseeing'}</span>
          <span style={styles.metaBadge}>⏱️ {durationDisplay}</span>
          <span style={styles.costBadge}>
            💰 ${parseFloat(item.cost || 0).toFixed(2)}
          </span>
          {item.notes && <span style={styles.notesText}>📝 {item.notes}</span>}
        </div>
      </div>

      {/* Action Buttons */}
      <div style={styles.actionsCol}>
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          disabled={disabled}
          style={styles.editBtn}
          title="Edit schedule and cost"
        >
          ✏️ Edit
        </button>
        <button
          type="button"
          onClick={() => onDeleteItem(item)}
          disabled={disabled}
          style={styles.deleteBtn}
          title="Remove from itinerary"
        >
          🗑️
        </button>
      </div>
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '10px',
    border: '1px solid #E5E7EB',
    borderLeftWidth: '4px',
    padding: '0.85rem 1.15rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.03)',
    transition: 'all 0.2s',
    flexWrap: 'wrap',
  },
  reorderCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  arrowBtn: {
    backgroundColor: '#F3F4F6',
    border: '1px solid #D1D5DB',
    borderRadius: '3px',
    color: '#0F2C59',
    fontSize: '0.6rem',
    padding: '2px 5px',
    lineHeight: 1,
  },
  checkbox: {
    width: '18px',
    height: '18px',
    cursor: 'pointer',
    accentColor: '#00A896',
  },
  timeSlot: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    minWidth: '80px',
  },
  timeStart: {
    fontSize: '0.95rem',
    fontWeight: 800,
    color: '#0F2C59',
  },
  timeEnd: {
    fontSize: '0.75rem',
    color: '#6B7280',
    fontWeight: 600,
  },
  noTimeBadge: {
    fontSize: '0.75rem',
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  detailsCol: {
    flex: '1 1 250px',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  categoryIcon: {
    fontSize: '1.1rem',
  },
  itemName: {
    fontSize: '1rem',
    fontWeight: 700,
    color: '#1F2937',
  },
  customBadge: {
    backgroundColor: '#FEF3C7',
    color: '#B45309',
    fontSize: '0.68rem',
    fontWeight: 700,
    padding: '0.1rem 0.45rem',
    borderRadius: '4px',
    textTransform: 'uppercase',
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
    flexWrap: 'wrap',
  },
  metaBadge: {
    fontSize: '0.78rem',
    color: '#4B5563',
    backgroundColor: '#F9FAFB',
    padding: '0.15rem 0.45rem',
    borderRadius: '4px',
    border: '1px solid #E5E7EB',
  },
  costBadge: {
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#059669',
    backgroundColor: '#ECFDF5',
    padding: '0.15rem 0.45rem',
    borderRadius: '4px',
    border: '1px solid #A7F3D0',
  },
  notesText: {
    fontSize: '0.78rem',
    color: '#6B7280',
    fontStyle: 'italic',
  },
  actionsCol: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  editBtn: {
    backgroundColor: '#F3F4F6',
    border: '1px solid #D1D5DB',
    color: '#374151',
    borderRadius: '6px',
    padding: '0.4rem 0.75rem',
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  deleteBtn: {
    backgroundColor: '#FEE2E2',
    border: 'none',
    color: '#DC2626',
    borderRadius: '6px',
    padding: '0.4rem 0.65rem',
    fontSize: '0.85rem',
    cursor: 'pointer',
  },
};
