import React from 'react';

export default function DayItinerary({
  dayNumber,
  calendarDate,
  cityName,
  activities = [],
}) {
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

  const dayTotalCost = activities.reduce((sum, item) => sum + parseFloat(item.cost || 0), 0);

  return (
    <div style={styles.dayCard}>
      {/* Day Header Bar */}
      <div style={styles.dayHeader}>
        <div style={styles.dayLeft}>
          <span style={styles.dayBadge}>DAY {dayNumber}</span>
          {calendarDate && <span style={styles.dateText}>{formatDate(calendarDate)}</span>}
          {cityName && <span style={styles.cityBadge}>📍 {cityName}</span>}
        </div>

        <div style={styles.dayRight}>
          <span style={styles.dayCost}>
            💰 Subtotal: ${dayTotalCost.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Activities Content */}
      <div style={styles.activitiesContainer}>
        {activities.length === 0 ? (
          <div style={styles.emptyDayNotice}>
            <span>No activities scheduled for Day {dayNumber}.</span>
          </div>
        ) : (
          <div style={styles.activitiesList}>
            {activities.map((item) => {
              const startFormatted = item.start_time ? item.start_time.slice(0, 5) : null;
              const endFormatted = calculateEndTime(startFormatted, item.duration_minutes);
              const durationText =
                item.duration_minutes >= 60
                  ? `${(item.duration_minutes / 60).toFixed(item.duration_minutes % 60 === 0 ? 0 : 1)}h`
                  : `${item.duration_minutes}m`;

              return (
                <div key={item.id} style={styles.activityCard}>
                  {/* Time Column */}
                  <div style={styles.timeCol}>
                    {startFormatted ? (
                      <>
                        <span style={styles.startTime}>{startFormatted}</span>
                        {endFormatted && <span style={styles.endTime}>→ {endFormatted}</span>}
                      </>
                    ) : (
                      <span style={styles.anytimeText}>Flexible Time</span>
                    )}
                  </div>

                  {/* Activity Details */}
                  <div style={styles.detailsCol}>
                    <div style={styles.titleRow}>
                      <span style={styles.categoryIcon}>{getCategoryIcon(item.category)}</span>
                      <span style={styles.activityName}>{item.display_name}</span>
                      {item.custom_name && !item.activity && (
                        <span style={styles.customBadge}>Custom</span>
                      )}
                      {item.is_completed && (
                        <span style={styles.completedBadge}>✓ Done</span>
                      )}
                    </div>

                    <div style={styles.metaRow}>
                      <span style={styles.metaBadge}>🏷️ {item.category || 'Sightseeing'}</span>
                      <span style={styles.metaBadge}>⏱️ {durationText}</span>
                      <span style={styles.costBadge}>
                        💰 ${parseFloat(item.cost || 0).toFixed(2)}
                      </span>
                      {item.notes && <span style={styles.notesText}>📝 {item.notes}</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  dayCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E2E8F0',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(15, 44, 89, 0.04)',
    display: 'flex',
    flexDirection: 'column',
    pageBreakInside: 'avoid',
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
  dayLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flexWrap: 'wrap',
  },
  dayBadge: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    fontSize: '0.8rem',
    fontWeight: 800,
    padding: '0.25rem 0.65rem',
    borderRadius: '6px',
  },
  dateText: {
    fontSize: '0.95rem',
    fontWeight: 700,
    color: '#1E293B',
  },
  cityBadge: {
    fontSize: '0.82rem',
    fontWeight: 600,
    color: '#00A896',
    backgroundColor: '#F0FDFA',
    border: '1px solid #CCFBF1',
    padding: '0.15rem 0.5rem',
    borderRadius: '6px',
  },
  dayRight: {
    display: 'flex',
    alignItems: 'center',
  },
  dayCost: {
    fontSize: '0.85rem',
    fontWeight: 700,
    color: '#047857',
    backgroundColor: '#ECFDF5',
    padding: '0.25rem 0.65rem',
    borderRadius: '6px',
  },
  activitiesContainer: {
    padding: '1.25rem',
  },
  emptyDayNotice: {
    padding: '1.25rem',
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: '0.88rem',
    fontStyle: 'italic',
    backgroundColor: '#F8FAFC',
    borderRadius: '8px',
  },
  activitiesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  activityCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: '10px',
    border: '1px solid #E2E8F0',
    borderLeft: '4px solid #00A896',
    padding: '0.85rem 1.15rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
    flexWrap: 'wrap',
  },
  timeCol: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: '80px',
  },
  startTime: {
    fontSize: '1rem',
    fontWeight: 800,
    color: '#0F2C59',
  },
  endTime: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#64748B',
  },
  anytimeText: {
    fontSize: '0.75rem',
    color: '#94A3B8',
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
  activityName: {
    fontSize: '1rem',
    fontWeight: 700,
    color: '#1E293B',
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
  completedBadge: {
    backgroundColor: '#DCFCE7',
    color: '#15803D',
    fontSize: '0.68rem',
    fontWeight: 700,
    padding: '0.1rem 0.45rem',
    borderRadius: '4px',
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
    flexWrap: 'wrap',
  },
  metaBadge: {
    fontSize: '0.78rem',
    color: '#475569',
    backgroundColor: '#FFFFFF',
    padding: '0.15rem 0.45rem',
    borderRadius: '4px',
    border: '1px solid #CBD5E1',
  },
  costBadge: {
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#059669',
    backgroundColor: '#FFFFFF',
    padding: '0.15rem 0.45rem',
    borderRadius: '4px',
    border: '1px solid #A7F3D0',
  },
  notesText: {
    fontSize: '0.78rem',
    color: '#64748B',
    fontStyle: 'italic',
  },
};
