import React, { useState } from 'react';
import DayItinerary from './DayItinerary';

export default function CityStop({ stop, isCollapsible = true }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (!stop) return null;

  const cityName = stop.destination_details?.name || 'City';
  const country = stop.destination_details?.country || '';
  const stayDays = stop.stay_days || 1;
  const stopItems = stop.itinerary_items || [];

  const formatDate = (dateStr) => {
    if (!dateStr) return 'TBD';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const addDays = (dateStr, days) => {
    if (!dateStr) return null;
    try {
      const d = new Date(dateStr);
      d.setDate(d.getDate() + days);
      return d;
    } catch {
      return null;
    }
  };

  const stopTotalCost = stopItems.reduce(
    (sum, item) => sum + parseFloat(item.cost || 0),
    0
  );

  return (
    <div style={styles.stopContainer}>
      {/* City Stop Header Banner */}
      <div
        style={styles.stopHeader}
        onClick={() => isCollapsible && setIsCollapsed(!isCollapsed)}
      >
        <div style={styles.stopHeaderLeft}>
          <span style={styles.stopOrderBadge}>STOP #{stop.stop_order}</span>
          <div style={styles.cityInfo}>
            <h2 style={styles.cityName}>
              {cityName}
              {country ? `, ${country}` : ''}
            </h2>
            <div style={styles.stopMeta}>
              <span>📅 {formatDate(stop.start_date)} — {formatDate(stop.end_date)}</span>
              <span>•</span>
              <span>⏱️ {stayDays} {stayDays === 1 ? 'Day' : 'Days'}</span>
              <span>•</span>
              <span>🎯 {stopItems.length} {stopItems.length === 1 ? 'Activity' : 'Activities'}</span>
            </div>
          </div>
        </div>

        <div style={styles.stopHeaderRight}>
          <span style={styles.stopCostBadge}>
            ${stopTotalCost.toFixed(2)}
          </span>
          {isCollapsible && (
            <button
              type="button"
              style={styles.collapseToggle}
              aria-label="Toggle section"
            >
              {isCollapsed ? '▼' : '▲'}
            </button>
          )}
        </div>
      </div>

      {/* City Stop Notes if present */}
      {stop.notes && (
        <div style={styles.notesBox}>
          <span style={styles.notesIcon}>📌</span>
          <span style={styles.notesContent}>{stop.notes}</span>
        </div>
      )}

      {/* Days List */}
      {!isCollapsed && (
        <div style={styles.daysList}>
          {Array.from({ length: stayDays }, (_, dayIndex) => {
            const currentDayNumber = dayIndex + 1;
            const dayDate = addDays(stop.start_date, dayIndex);
            const dayActivities = stopItems
              .filter((item) => item.day_number === currentDayNumber)
              .sort((a, b) => {
                if (a.order !== b.order) return (a.order || 0) - (b.order || 0);
                return (a.start_time || '').localeCompare(b.start_time || '');
              });

            return (
              <DayItinerary
                key={`${stop.id}-day-${currentDayNumber}`}
                dayNumber={currentDayNumber}
                calendarDate={dayDate}
                cityName={cityName}
                activities={dayActivities}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  stopContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    border: '1px solid #E2E8F0',
    overflow: 'hidden',
    boxShadow: '0 4px 15px rgba(15, 44, 89, 0.05)',
    display: 'flex',
    flexDirection: 'column',
    pageBreakInside: 'avoid',
  },
  stopHeader: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    padding: '1.25rem 1.75rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: 'pointer',
    flexWrap: 'wrap',
    gap: '1rem',
    userSelect: 'none',
  },
  stopHeaderLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  stopOrderBadge: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    fontSize: '0.75rem',
    fontWeight: 800,
    padding: '0.3rem 0.65rem',
    borderRadius: '6px',
    letterSpacing: '0.04em',
  },
  cityInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
  },
  cityName: {
    fontSize: '1.35rem',
    fontWeight: 800,
    margin: 0,
    color: '#FFFFFF',
  },
  stopMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.85rem',
    color: '#CBD5E1',
    flexWrap: 'wrap',
  },
  stopHeaderRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.85rem',
  },
  stopCostBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    color: '#FED7AA',
    fontSize: '0.95rem',
    fontWeight: 800,
    padding: '0.35rem 0.85rem',
    borderRadius: '8px',
  },
  collapseToggle: {
    background: 'none',
    border: 'none',
    color: '#FFFFFF',
    fontSize: '0.9rem',
    cursor: 'pointer',
  },
  notesBox: {
    backgroundColor: '#FFFBEB',
    borderBottom: '1px solid #FEF3C7',
    padding: '0.75rem 1.75rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.88rem',
    color: '#92400E',
  },
  notesIcon: {
    fontSize: '1rem',
  },
  notesContent: {
    fontWeight: 500,
  },
  daysList: {
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
    backgroundColor: '#F8FAFC',
  },
};
