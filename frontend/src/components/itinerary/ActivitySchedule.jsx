import React, { useState } from 'react';
import DaySection from './DaySection';

export default function ActivitySchedule({
  tripId,
  stops = [],
  onAddActivity,
  onUpdateActivity,
  onDeleteActivity,
  onReorderActivities,
  disabled,
}) {
  const [selectedCityFilter, setSelectedCityFilter] = useState('ALL');

  if (!stops || stops.length === 0) {
    return (
      <div style={styles.emptyContainer}>
        <div style={styles.emptyIcon}>🗓️</div>
        <h3 style={styles.emptyTitle}>Your schedule canvas is ready</h3>
        <p style={styles.emptyText}>
          Add at least one city stop above to begin organizing daily activities, timings, and budgets.
        </p>
      </div>
    );
  }

  // Filter stops if user chose a specific city
  const filteredStops =
    selectedCityFilter === 'ALL'
      ? stops
      : stops.filter((s) => String(s.id) === String(selectedCityFilter));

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

  return (
    <div style={styles.scheduleSection}>
      {/* Section Header with City Filter Tabs */}
      <div style={styles.sectionHeader}>
        <div>
          <h2 style={styles.sectionTitle}>Day-by-Day Activity Schedule ⏰</h2>
          <p style={styles.sectionSubtitle}>
            Manage activity time slots, duration, and expenses organized by day and city stop.
          </p>
        </div>

        {/* City Filter Pills */}
        <div style={styles.filterPills}>
          <button
            type="button"
            onClick={() => setSelectedCityFilter('ALL')}
            style={{
              ...styles.filterPill,
              backgroundColor: selectedCityFilter === 'ALL' ? '#0F2C59' : '#FFFFFF',
              color: selectedCityFilter === 'ALL' ? '#FFFFFF' : '#4B5563',
              borderColor: selectedCityFilter === 'ALL' ? '#0F2C59' : '#D1D5DB',
            }}
          >
            All Cities ({stops.length})
          </button>
          {stops.map((stop) => {
            const isSelected = String(selectedCityFilter) === String(stop.id);
            return (
              <button
                key={stop.id}
                type="button"
                onClick={() => setSelectedCityFilter(stop.id)}
                style={{
                  ...styles.filterPill,
                  backgroundColor: isSelected ? '#00A896' : '#FFFFFF',
                  color: isSelected ? '#FFFFFF' : '#4B5563',
                  borderColor: isSelected ? '#00A896' : '#D1D5DB',
                }}
              >
                {stop.destination_details?.name || `Stop ${stop.stop_order}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Render Days for filtered stops */}
      <div style={styles.daysList}>
        {filteredStops.map((stop) => {
          const stayDays = stop.stay_days || 1;
          const stopItems = stop.itinerary_items || [];

          return (
            <div key={stop.id} style={styles.stopGroup}>
              <div style={styles.stopDivider}>
                <span style={styles.stopDividerTitle}>
                  📍 Stop #{stop.stop_order}: {stop.destination_details?.name || 'City'}
                  {stop.destination_details?.country ? `, ${stop.destination_details.country}` : ''}
                </span>
                <span style={styles.stopDividerDuration}>
                  ({stayDays} {stayDays === 1 ? 'day' : 'days'} • {stop.start_date || 'TBD'} to {stop.end_date || 'TBD'})
                </span>
              </div>

              <div style={styles.stopDaysGrid}>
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
                    <DaySection
                      key={`${stop.id}-day-${currentDayNumber}`}
                      tripId={tripId}
                      stop={stop}
                      dayNumber={currentDayNumber}
                      calendarDate={dayDate}
                      activities={dayActivities}
                      onAddActivity={onAddActivity}
                      onUpdateActivity={onUpdateActivity}
                      onDeleteActivity={onDeleteActivity}
                      onReorderActivities={onReorderActivities}
                      disabled={disabled}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  scheduleSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  sectionHeader: {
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
  filterPills: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  filterPill: {
    border: '1px solid',
    borderRadius: '20px',
    padding: '0.35rem 0.85rem',
    fontSize: '0.82rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  daysList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  stopGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  stopDivider: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '0.75rem',
    borderBottom: '2px solid #E2E8F0',
    paddingBottom: '0.5rem',
    flexWrap: 'wrap',
  },
  stopDividerTitle: {
    fontSize: '1.15rem',
    fontWeight: 800,
    color: '#0F2C59',
  },
  stopDividerDuration: {
    fontSize: '0.85rem',
    color: '#64748B',
    fontWeight: 500,
  },
  stopDaysGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  emptyContainer: {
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
    maxWidth: '450px',
    margin: '0 auto',
  },
};
