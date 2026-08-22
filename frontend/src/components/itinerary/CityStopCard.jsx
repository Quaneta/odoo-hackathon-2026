import React, { useState } from 'react';

export default function CityStopCard({
  stop,
  index,
  totalStops,
  onMoveUp,
  onMoveDown,
  onUpdateDays,
  onDelete,
  isFirst,
  isLast,
  disabled,
}) {
  const [daysInput, setDaysInput] = useState(stop.stay_days || 1);
  const [updating, setUpdating] = useState(false);

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const handleDaysChange = async (newDays) => {
    const validDays = Math.max(1, parseInt(newDays, 10) || 1);
    setDaysInput(validDays);
    if (validDays !== stop.stay_days) {
      setUpdating(true);
      try {
        await onUpdateDays(stop.id, validDays);
      } finally {
        setUpdating(false);
      }
    }
  };

  const cityName = stop.destination_details?.name || 'City';
  const country = stop.destination_details?.country || '';
  const region = stop.destination_details?.region || '';
  const itemsCount = stop.itinerary_items ? stop.itinerary_items.length : 0;

  return (
    <div style={styles.card}>
      {/* Left: Stop Number & Reorder Arrows */}
      <div style={styles.orderControls}>
        <button
          type="button"
          onClick={() => onMoveUp(index)}
          disabled={isFirst || disabled}
          style={{
            ...styles.arrowBtn,
            opacity: isFirst || disabled ? 0.3 : 1,
            cursor: isFirst || disabled ? 'not-allowed' : 'pointer',
          }}
          title="Move Stop Earlier"
        >
          ▲
        </button>
        <span style={styles.orderNumber}>#{index + 1}</span>
        <button
          type="button"
          onClick={() => onMoveDown(index)}
          disabled={isLast || disabled}
          style={{
            ...styles.arrowBtn,
            opacity: isLast || disabled ? 0.3 : 1,
            cursor: isLast || disabled ? 'not-allowed' : 'pointer',
          }}
          title="Move Stop Later"
        >
          ▼
        </button>
      </div>

      {/* Middle: City Destination Info */}
      <div style={styles.cityInfo}>
        <div style={styles.cityTitleRow}>
          <h3 style={styles.cityName}>{cityName}</h3>
          {country && <span style={styles.countryBadge}>{country}</span>}
          {region && <span style={styles.regionBadge}>{region}</span>}
        </div>

        <div style={styles.dateRow}>
          <span style={styles.dateBadge}>
            📅 {formatDate(stop.start_date)} — {formatDate(stop.end_date)}
          </span>
          <span style={styles.itemsCountBadge}>
            🎯 {itemsCount} {itemsCount === 1 ? 'activity' : 'activities'}
          </span>
        </div>
      </div>

      {/* Right: Stay Days Stepper & Actions */}
      <div style={styles.rightActions}>
        <div style={styles.stepperContainer}>
          <label style={styles.stepperLabel}>Days</label>
          <div style={styles.stepperBox}>
            <button
              type="button"
              onClick={() => handleDaysChange(stop.stay_days - 1)}
              disabled={stop.stay_days <= 1 || updating || disabled}
              style={styles.stepBtn}
              title="Decrease days"
            >
              −
            </button>
            <span style={styles.stepValue}>{stop.stay_days}</span>
            <button
              type="button"
              onClick={() => handleDaysChange(stop.stay_days + 1)}
              disabled={updating || disabled}
              style={styles.stepBtn}
              title="Increase days"
            >
              +
            </button>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onDelete(stop)}
          disabled={disabled}
          style={styles.deleteBtn}
          title="Remove this city stop"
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
    borderRadius: '12px',
    padding: '1rem 1.25rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '1.25rem',
    boxShadow: '0 2px 8px rgba(15, 44, 89, 0.06)',
    border: '1px solid #E5E7EB',
    flexWrap: 'wrap',
  },
  orderControls: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2px',
    minWidth: '36px',
  },
  arrowBtn: {
    backgroundColor: '#F3F4F6',
    border: '1px solid #D1D5DB',
    borderRadius: '4px',
    color: '#0F2C59',
    fontSize: '0.65rem',
    padding: '2px 6px',
    lineHeight: 1,
    transition: 'background 0.2s',
  },
  orderNumber: {
    fontSize: '0.85rem',
    fontWeight: 800,
    color: '#0F2C59',
    margin: '2px 0',
  },
  cityInfo: {
    flex: '1 1 250px',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  cityTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  cityName: {
    fontSize: '1.2rem',
    fontWeight: 800,
    color: '#0F2C59',
    margin: 0,
  },
  countryBadge: {
    backgroundColor: '#E0F2FE',
    color: '#0369A1',
    fontSize: '0.75rem',
    fontWeight: 700,
    padding: '0.15rem 0.5rem',
    borderRadius: '6px',
  },
  regionBadge: {
    backgroundColor: '#F3F4F6',
    color: '#4B5563',
    fontSize: '0.72rem',
    fontWeight: 600,
    padding: '0.15rem 0.45rem',
    borderRadius: '6px',
  },
  dateRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flexWrap: 'wrap',
  },
  dateBadge: {
    fontSize: '0.82rem',
    fontWeight: 600,
    color: '#00A896',
  },
  itemsCountBadge: {
    fontSize: '0.78rem',
    color: '#6B7280',
    fontWeight: 500,
  },
  rightActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  stepperContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.2rem',
  },
  stepperLabel: {
    fontSize: '0.7rem',
    color: '#6B7280',
    textTransform: 'uppercase',
    fontWeight: 700,
    letterSpacing: '0.04em',
  },
  stepperBox: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    border: '1px solid #D1D5DB',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  stepBtn: {
    backgroundColor: '#F3F4F6',
    border: 'none',
    color: '#0F2C59',
    fontSize: '1rem',
    fontWeight: 700,
    width: '28px',
    height: '30px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'background 0.2s',
  },
  stepValue: {
    padding: '0 0.65rem',
    fontSize: '0.9rem',
    fontWeight: 800,
    color: '#0F2C59',
    minWidth: '22px',
    textAlign: 'center',
  },
  deleteBtn: {
    backgroundColor: '#FEE2E2',
    color: '#DC2626',
    border: 'none',
    borderRadius: '8px',
    padding: '0.5rem 0.65rem',
    fontSize: '0.9rem',
    cursor: 'pointer',
    transition: 'background 0.2s',
  },
};
