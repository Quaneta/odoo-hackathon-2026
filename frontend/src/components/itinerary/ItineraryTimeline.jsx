import React from 'react';

export default function ItineraryTimeline({ stops = [] }) {
  if (!stops || stops.length === 0) {
    return (
      <div style={styles.emptyContainer}>
        <div style={styles.emptyIcon}>⏱️</div>
        <h3 style={styles.emptyTitle}>No Timeline Events Available</h3>
        <p style={styles.emptyText}>
          Add city stops and daily activities to view your complete chronological journey timeline.
        </p>
      </div>
    );
  }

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

  let globalDayCounter = 0;

  return (
    <div style={styles.timelineWrapper}>
      {stops.map((stop, stopIdx) => {
        const cityName = stop.destination_details?.name || 'City';
        const country = stop.destination_details?.country || '';
        const stayDays = stop.stay_days || 1;
        const stopItems = stop.itinerary_items || [];

        return (
          <div key={stop.id} style={styles.cityTimelineSection}>
            {/* City Level Milestone Header */}
            <div style={styles.cityMilestoneHeader}>
              <div style={styles.cityMilestoneNode}>📍</div>
              <div style={styles.cityMilestoneInfo}>
                <span style={styles.cityMilestoneBadge}>STOP #{stopIdx + 1}</span>
                <h3 style={styles.cityMilestoneTitle}>
                  {cityName}
                  {country ? `, ${country}` : ''}
                </h3>
                <span style={styles.cityMilestoneMeta}>
                  {stayDays} {stayDays === 1 ? 'day' : 'days'} • {stop.start_date} → {stop.end_date}
                </span>
              </div>
            </div>

            {/* Days in this city */}
            <div style={styles.cityDaysTimeline}>
              {Array.from({ length: stayDays }, (_, dayIdx) => {
                globalDayCounter += 1;
                const currentDayNumber = dayIdx + 1;
                const dayDate = addDays(stop.start_date, dayIdx);
                const dayActivities = stopItems
                  .filter((item) => item.day_number === currentDayNumber)
                  .sort((a, b) => {
                    if (a.order !== b.order) return (a.order || 0) - (b.order || 0);
                    return (a.start_time || '').localeCompare(b.start_time || '');
                  });

                return (
                  <div key={`${stop.id}-day-${currentDayNumber}`} style={styles.dayTimelineBlock}>
                    {/* Day Date Marker */}
                    <div style={styles.dayDateNode}>
                      <div style={styles.dayDatePill}>
                        <span style={styles.dayNum}>Day {globalDayCounter}</span>
                        {dayDate && (
                          <span style={styles.dayFormattedDate}>{formatDate(dayDate)}</span>
                        )}
                        <span style={styles.dayCityLabel}>({cityName} Day {currentDayNumber})</span>
                      </div>
                    </div>

                    {/* Chronological Activity Nodes */}
                    <div style={styles.activitiesTrack}>
                      {dayActivities.length === 0 ? (
                        <div style={styles.emptyTrackCard}>
                          <span>No activities scheduled for this day</span>
                        </div>
                      ) : (
                        dayActivities.map((act, actIdx) => {
                          const startFormatted = act.start_time ? act.start_time.slice(0, 5) : null;
                          const endFormatted = calculateEndTime(startFormatted, act.duration_minutes);
                          const durationText =
                            act.duration_minutes >= 60
                              ? `${(act.duration_minutes / 60).toFixed(act.duration_minutes % 60 === 0 ? 0 : 1)}h`
                              : `${act.duration_minutes}m`;

                          return (
                            <div key={act.id} style={styles.activityNodeRow}>
                              {/* Left Time Node */}
                              <div style={styles.timeNodeCol}>
                                <div style={styles.nodeCircle}>{getCategoryIcon(act.category)}</div>
                                <span style={styles.nodeTime}>
                                  {startFormatted || 'Flexible'}
                                </span>
                              </div>

                              {/* Right Event Card */}
                              <div style={styles.eventCard}>
                                <div style={styles.eventTopRow}>
                                  <span style={styles.eventTitle}>{act.display_name}</span>
                                  <span style={styles.eventCost}>
                                    ${parseFloat(act.cost || 0).toFixed(2)}
                                  </span>
                                </div>

                                <div style={styles.eventMetaRow}>
                                  {startFormatted && (
                                    <span style={styles.metaChip}>
                                      ⏰ {startFormatted} {endFormatted ? `→ ${endFormatted}` : ''}
                                    </span>
                                  )}
                                  <span style={styles.metaChip}>⏱️ {durationText}</span>
                                  <span style={styles.metaChip}>🏷️ {act.category || 'Sightseeing'}</span>
                                  {act.custom_name && !act.activity && (
                                    <span style={styles.customChip}>Custom</span>
                                  )}
                                </div>

                                {act.notes && (
                                  <div style={styles.eventNotes}>
                                    📝 {act.notes}
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

const styles = {
  timelineWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  cityTimelineSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  cityMilestoneHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    padding: '1rem 1.5rem',
    borderRadius: '14px',
    boxShadow: '0 4px 15px rgba(15, 44, 89, 0.1)',
  },
  cityMilestoneNode: {
    fontSize: '1.5rem',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cityMilestoneInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
  },
  cityMilestoneBadge: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    fontSize: '0.72rem',
    fontWeight: 800,
    padding: '0.15rem 0.5rem',
    borderRadius: '4px',
    alignSelf: 'flex-start',
  },
  cityMilestoneTitle: {
    fontSize: '1.3rem',
    fontWeight: 800,
    margin: 0,
  },
  cityMilestoneMeta: {
    fontSize: '0.82rem',
    color: '#CBD5E1',
  },
  cityDaysTimeline: {
    paddingLeft: '1.5rem',
    borderLeft: '3px dashed #CBD5E1',
    marginLeft: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.75rem',
  },
  dayTimelineBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  dayDateNode: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginLeft: '-2.15rem',
  },
  dayDatePill: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    padding: '0.4rem 1rem',
    borderRadius: '20px',
    boxShadow: '0 2px 8px rgba(0, 168, 150, 0.3)',
    flexWrap: 'wrap',
  },
  dayNum: {
    fontWeight: 800,
    fontSize: '0.85rem',
    letterSpacing: '0.04em',
  },
  dayFormattedDate: {
    fontWeight: 600,
    fontSize: '0.85rem',
    color: '#E0F2FE',
  },
  dayCityLabel: {
    fontSize: '0.78rem',
    color: '#CCFBF1',
    fontStyle: 'italic',
  },
  activitiesTrack: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
    paddingLeft: '0.5rem',
  },
  emptyTrackCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: '10px',
    padding: '1rem',
    color: '#94A3B8',
    fontSize: '0.85rem',
    fontStyle: 'italic',
    border: '1px solid #E2E8F0',
  },
  activityNodeRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '1.25rem',
    position: 'relative',
  },
  timeNodeCol: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    minWidth: '55px',
    marginTop: '0.25rem',
  },
  nodeCircle: {
    backgroundColor: '#FFFFFF',
    border: '2px solid #00A896',
    borderRadius: '50%',
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.95rem',
    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.08)',
  },
  nodeTime: {
    fontSize: '0.78rem',
    fontWeight: 800,
    color: '#0F2C59',
    marginTop: '0.35rem',
    textAlign: 'center',
  },
  eventCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    padding: '1rem 1.25rem',
    boxShadow: '0 2px 10px rgba(15, 44, 89, 0.04)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.45rem',
  },
  eventTopRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '0.75rem',
    flexWrap: 'wrap',
  },
  eventTitle: {
    fontSize: '1.05rem',
    fontWeight: 700,
    color: '#0F2C59',
  },
  eventCost: {
    fontSize: '0.95rem',
    fontWeight: 800,
    color: '#059669',
    backgroundColor: '#ECFDF5',
    padding: '0.2rem 0.55rem',
    borderRadius: '6px',
  },
  eventMetaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  metaChip: {
    fontSize: '0.78rem',
    color: '#475569',
    backgroundColor: '#F1F5F9',
    padding: '0.15rem 0.5rem',
    borderRadius: '4px',
  },
  customChip: {
    backgroundColor: '#FEF3C7',
    color: '#B45309',
    fontSize: '0.7rem',
    fontWeight: 700,
    padding: '0.1rem 0.45rem',
    borderRadius: '4px',
  },
  eventNotes: {
    fontSize: '0.82rem',
    color: '#64748B',
    fontStyle: 'italic',
    marginTop: '0.2rem',
  },
  emptyContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '3rem 2rem',
    textAlign: 'center',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
    border: '2px dashed #CBD5E1',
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
    color: '#64748B',
    fontSize: '0.9rem',
    maxWidth: '400px',
    margin: '0 auto',
  },
};
