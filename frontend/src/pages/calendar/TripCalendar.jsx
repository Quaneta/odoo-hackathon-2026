import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import itineraryService from '../../services/itineraryService';
import tripService from '../../services/tripService';

// Generated accessible color palette for city stop segments
const CITY_COLORS = [
  { main: '#00A896', light: '#E6F6F4', border: '#B2E4E0', text: '#00594F' }, // Tropical Teal
  { main: '#F86F03', light: '#FEF1E6', border: '#FDCBA1', text: '#944000' }, // Sunset Orange
  { main: '#0F2C59', light: '#E7ECF3', border: '#B7C6DC', text: '#0F2C59' }, // Deep Ocean Blue
  { main: '#8B5CF6', light: '#F3E8FF', border: '#DDD6FE', text: '#5B21B6' }, // Purple
  { main: '#EC4899', light: '#FCE7F3', border: '#FBCFE8', text: '#9D174D' }, // Pink
  { main: '#10B981', light: '#D1FAE5', border: '#A7F3D0', text: '#065F46' }, // Emerald
  { main: '#D97706', light: '#FEF3C7', border: '#FDE68A', text: '#92400E' }, // Amber
];

export default function TripCalendar() {
  const { id, tripId: paramTripId } = useParams();
  const initialTripId = id || paramTripId;
  const navigate = useNavigate();

  const [userTrips, setUserTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState(initialTripId || '');
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('combined'); // 'timeline', 'calendar', 'combined'
  const [selectedDayData, setSelectedDayData] = useState(null); // For day expansion modal

  // 1. Fetch user trips list for the trip switcher
  useEffect(() => {
    async function loadTripsList() {
      try {
        const tripsData = await tripService.getTrips();
        const tripsList = Array.isArray(tripsData) ? tripsData : [];
        setUserTrips(tripsList);

        if (!selectedTripId && tripsList.length > 0) {
          setSelectedTripId(String(tripsList[0].id));
        }
      } catch (err) {
        console.error('Error fetching user trips list for calendar:', err);
      }
    }
    loadTripsList();
  }, []);

  // Update selectedTripId if URL param changes
  useEffect(() => {
    if (initialTripId && initialTripId !== selectedTripId) {
      setSelectedTripId(initialTripId);
    }
  }, [initialTripId]);

  // 2. Fetch itinerary data for the active selectedTripId
  useEffect(() => {
    async function loadItineraryData() {
      if (!selectedTripId) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError('');
        const fetchFn = itineraryService.getTripItinerary || itineraryService.getItinerary;
        const data = await fetchFn(selectedTripId);
        setItinerary(data);
      } catch (err) {
        console.error('Error fetching itinerary for calendar:', err);
        setError('Failed to load trip itinerary. Please check if the trip exists.');
      } finally {
        setLoading(false);
      }
    }

    if (selectedTripId) {
      loadItineraryData();
    }
  }, [selectedTripId]);

  // Utility to parse base date string (YYYY-MM-DD) into Date object
  const parseDate = (dateStr) => {
    if (!dateStr) return new Date();
    const parts = typeof dateStr === 'string' ? dateStr.split('T')[0].split('-').map(Number) : null;
    if (parts && parts.length === 3) {
      return new Date(parts[0], parts[1] - 1, parts[2]);
    }
    return new Date(dateStr);
  };

  // Utility to format Date object into readable string
  const formatDateString = (dateObj, formatType = 'short') => {
    if (!dateObj || isNaN(dateObj.getTime())) return '';
    if (formatType === 'short') {
      return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    if (formatType === 'full') {
      return dateObj.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
    return dateObj.toISOString().split('T')[0];
  };

  // Utility to format start_time string (e.g. "09:00:00") into "09:00 AM"
  const formatTime = (timeString) => {
    if (!timeString) return 'Anytime';
    try {
      const parts = timeString.split(':');
      const hrs = parseInt(parts[0], 10);
      const mins = parts[1];
      const ampm = hrs >= 12 ? 'PM' : 'AM';
      const formattedHrs = hrs % 12 || 12;
      return `${formattedHrs}:${mins} ${ampm}`;
    } catch {
      return timeString;
    }
  };

  const formatDuration = (mins) => {
    if (!mins) return '60 mins';
    if (mins < 60) return `${mins} mins`;
    const hrs = (mins / 60).toFixed(1);
    return `${hrs.endsWith('.0') ? hrs.slice(0, -2) : hrs} hrs`;
  };

  // Derive enriched city stop and daily timeline structure
  const buildTimelineStructure = () => {
    if (!itinerary) {
      return { stopsWithDates: [], allDays: [], startDate: null, endDate: null, totalDays: 0 };
    }

    const baseTripStartDate = itinerary.start_date ? parseDate(itinerary.start_date) : new Date();
    const baseTripEndDate = itinerary.end_date ? parseDate(itinerary.end_date) : baseTripStartDate;

    // Case 1: Trip has stops defined
    if (itinerary.stops && itinerary.stops.length > 0) {
      let cumulativeDays = 0;
      const allDays = [];

      const stopsWithDates = itinerary.stops.map((stop, index) => {
        const colorScheme = CITY_COLORS[index % CITY_COLORS.length];
        const destObj = stop.destination_details || (typeof stop.destination === 'object' && stop.destination !== null ? stop.destination : null) || {
          name: `Stop ${stop.stop_order}`,
          country: '',
        };

        const stopStartDate = stop.start_date
          ? parseDate(stop.start_date)
          : new Date(baseTripStartDate.getTime() + cumulativeDays * 86400000);

        const stayDaysCount = Math.max(1, stop.stay_days || 1);
        const stopEndDate = stop.end_date
          ? parseDate(stop.end_date)
          : new Date(stopStartDate.getTime() + (stayDaysCount - 1) * 86400000);

        // Build daily records for this stop
        const daysInStop = [];
        for (let dayNum = 1; dayNum <= stayDaysCount; dayNum++) {
          const dayDate = new Date(stopStartDate.getTime() + (dayNum - 1) * 86400000);
          const dayActivities = (stop.itinerary_items || [])
            .filter((item) => item.day_number === dayNum)
            .sort((a, b) => (a.start_time || '99:99').localeCompare(b.start_time || '99:99'));

          const dayTotalCost = dayActivities.reduce(
            (acc, curr) => acc + parseFloat(curr.cost || 0),
            0
          );

          const dayRecord = {
            stopId: stop.id,
            stopOrder: stop.stop_order,
            destination: destObj,
            colorScheme,
            dayNumber: dayNum,
            overallDayIndex: cumulativeDays + dayNum,
            dateObj: dayDate,
            dateFormatted: formatDateString(dayDate, 'short'),
            fullDateFormatted: formatDateString(dayDate, 'full'),
            activities: dayActivities,
            dayTotalCost,
          };

          daysInStop.push(dayRecord);
          allDays.push(dayRecord);
        }

        cumulativeDays += stayDaysCount;

        return {
          ...stop,
          destination: destObj,
          colorScheme,
          computedStartDate: stopStartDate,
          computedEndDate: stopEndDate,
          startDateFormatted: formatDateString(stopStartDate, 'short'),
          endDateFormatted: formatDateString(stopEndDate, 'short'),
          days: daysInStop,
        };
      });

      const tripStartDate = stopsWithDates[0]?.computedStartDate;
      const tripEndDate = stopsWithDates[stopsWithDates.length - 1]?.computedEndDate;

      return {
        stopsWithDates,
        allDays,
        startDate: tripStartDate,
        endDate: tripEndDate,
        totalDays: cumulativeDays,
      };
    }

    // Case 2: Trip has start/end dates but no stops yet -> compute default calendar days
    const diffTime = Math.max(0, baseTripEndDate.getTime() - baseTripStartDate.getTime());
    const dayCount = Math.max(1, Math.round(diffTime / 86400000) + 1);
    const defaultDays = [];
    for (let d = 1; d <= dayCount; d++) {
      const dayDate = new Date(baseTripStartDate.getTime() + (d - 1) * 86400000);
      defaultDays.push({
        stopId: null,
        stopOrder: 1,
        destination: { name: 'Destination Pending', country: '' },
        colorScheme: CITY_COLORS[0],
        dayNumber: d,
        overallDayIndex: d,
        dateObj: dayDate,
        dateFormatted: formatDateString(dayDate, 'short'),
        fullDateFormatted: formatDateString(dayDate, 'full'),
        activities: [],
        dayTotalCost: 0,
      });
    }

    return {
      stopsWithDates: [],
      allDays: defaultDays,
      startDate: baseTripStartDate,
      endDate: baseTripEndDate,
      totalDays: dayCount,
    };
  };

  const { stopsWithDates, allDays, startDate, endDate, totalDays } = buildTimelineStructure();

  const handleExportICS = () => {
    if (!itinerary || !allDays || allDays.length === 0) return;

    let icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//GlobeTrotter//Trip Calendar 1.0//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      `X-WR-CALNAME:${(itinerary.trip_title || 'Trip').replace(/[,;\\]/g, '')}`,
    ];

    allDays.forEach((day) => {
      const dateStr = day.dateObj.toISOString().replace(/[-:]/g, '').split('T')[0];

      // City stay day event
      icsContent.push(
        'BEGIN:VEVENT',
        `UID:trip-${selectedTripId}-day-${day.overallDayIndex}@globetrotter.app`,
        `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
        `DTSTART;VALUE=DATE:${dateStr}`,
        `SUMMARY:${day.destination?.name || 'City Stop'} (Day ${day.dayNumber})`,
        `DESCRIPTION:Day ${day.dayNumber} in ${day.destination?.name || 'Destination'}, ${day.destination?.country || ''}. ${day.activities.length} activities planned.`,
        `LOCATION:${day.destination?.name || ''}, ${day.destination?.country || ''}`,
        'STATUS:CONFIRMED',
        'END:VEVENT'
      );

      // Activity events
      day.activities.forEach((act) => {
        const startTime = act.start_time ? act.start_time.replace(/[:]/g, '').slice(0, 4) + '00' : '090000';
        const startDT = `${dateStr}T${startTime}`;
        const durationMins = act.duration_minutes || 60;

        icsContent.push(
          'BEGIN:VEVENT',
          `UID:act-${act.id}@globetrotter.app`,
          `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
          `DTSTART:${startDT}`,
          `SUMMARY:${(act.display_name || 'Activity').replace(/[,;\\]/g, '')}`,
          `DESCRIPTION:${(act.notes || '').replace(/[,;\\]/g, '')} [Category: ${act.category || 'SIGHTSEEING'}]`,
          `LOCATION:${day.destination?.name || ''}`,
          `DURATION:PT${durationMins}M`,
          'STATUS:CONFIRMED',
          'END:VEVENT'
        );
      });
    });

    icsContent.push('END:VCALENDAR');

    const blob = new Blob([icsContent.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${(itinerary.trip_title || 'Trip').toLowerCase().replace(/\s+/g, '_')}_calendar.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={styles.page}>
      <Navbar />

      <main style={styles.main}>
        <div style={styles.container}>
          {/* Top Breadcrumb Header & Trip Switcher */}
          <div style={styles.topBarRow}>
            {selectedTripId ? (
              <Link to={`/trips/${selectedTripId}`} style={styles.backLink}>
                ← Back to Trip Details
              </Link>
            ) : (
              <Link to="/trips" style={styles.backLink}>
                ← Back to My Trips
              </Link>
            )}

            {userTrips.length > 0 && (
              <div style={styles.tripSwitcherBox}>
                <label htmlFor="calendar-trip-select" style={styles.switcherLabel}>
                  Active Trip:
                </label>
                <select
                  id="calendar-trip-select"
                  value={selectedTripId}
                  onChange={(e) => {
                    setSelectedTripId(e.target.value);
                    navigate(`/trips/${e.target.value}/calendar`);
                  }}
                  style={styles.tripSelectDropdown}
                >
                  {userTrips.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.start_date || 'TBD'})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {loading ? (
            <div style={styles.loadingCard}>
              <div style={styles.spinner}>⏳</div>
              <p>Loading itinerary timeline & calendar...</p>
            </div>
          ) : error ? (
            <div style={styles.errorCard}>
              <h3>Itinerary Not Found</h3>
              <p>{error}</p>
              <Link to="/trips" style={styles.primaryBtn}>
                Return to My Trips
              </Link>
            </div>
          ) : !itinerary && userTrips.length === 0 ? (
            <div style={styles.emptyNoticeBox}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📅</div>
              <h3>No Trips Planned Yet</h3>
              <p>Create your first adventure to visualize your travel schedule on the calendar.</p>
              <Link to="/trips/new" style={styles.primaryBtn}>
                + Plan New Trip
              </Link>
            </div>
          ) : (
            <>
              {/* Header Title Section */}
              <section style={styles.headerCard}>
                <div style={styles.headerMain}>
                  <span style={styles.badge}>Visual Travel Schedule</span>
                  <h1 style={styles.title}>{itinerary?.trip_title || 'Trip Itinerary'} — Calendar 📅</h1>
                  {startDate && endDate && (
                    <p style={styles.subtitle}>
                      {stopsWithDates.length > 0 ? (
                        <>📍 {stopsWithDates.map((s) => s.destination?.name).filter(Boolean).join(' → ')} | </>
                      ) : null}
                      🗓️ {formatDateString(startDate, 'short')} – {formatDateString(endDate, 'short')} ({totalDays}{' '}
                      {totalDays === 1 ? 'Day' : 'Days'})
                    </p>
                  )}
                </div>

                <div style={styles.headerActions}>
                  <div style={styles.btnRow}>
                    <button
                      onClick={handleExportICS}
                      style={styles.exportBtn}
                      title="Download iCal file for Google Calendar, Apple Calendar, or Outlook"
                    >
                      📥 Export (.ics)
                    </button>
                    {selectedTripId && (
                      <button
                        onClick={() => navigate(`/trips/${selectedTripId}/itinerary`)}
                        style={styles.editBtn}
                      >
                        ⚡ Edit Itinerary
                      </button>
                    )}
                  </div>

                  <div style={styles.viewToggleGroup}>
                    <button
                      onClick={() => setViewMode('combined')}
                      style={{
                        ...styles.toggleBtn,
                        ...(viewMode === 'combined' ? styles.activeToggle : {}),
                      }}
                    >
                      🗓️ Combined
                    </button>
                    <button
                      onClick={() => setViewMode('timeline')}
                      style={{
                        ...styles.toggleBtn,
                        ...(viewMode === 'timeline' ? styles.activeToggle : {}),
                      }}
                    >
                      📊 Timeline
                    </button>
                    <button
                      onClick={() => setViewMode('calendar')}
                      style={{
                        ...styles.toggleBtn,
                        ...(viewMode === 'calendar' ? styles.activeToggle : {}),
                      }}
                    >
                      📅 Calendar
                    </button>
                  </div>
                </div>
              </section>

              {/* SECTION 1: VISUAL HORIZONTAL / STACKED TIMELINE */}
              {(viewMode === 'combined' || viewMode === 'timeline') && (
                <section style={styles.sectionCard}>
                  <div style={styles.sectionHeader}>
                    <h2 style={styles.sectionTitle}>City Stays & Duration Timeline 📊</h2>
                    <span style={styles.metaBadge}>{stopsWithDates.length} City Stops</span>
                  </div>

                  {stopsWithDates.length === 0 ? (
                    <p style={styles.emptyNotice}>No city stops scheduled yet.</p>
                  ) : (
                    <div style={styles.timelineWrapper}>
                      {/* Desktop Horizontal Segmented Bar */}
                      <div style={styles.horizontalBarContainer}>
                        {stopsWithDates.map((stop) => {
                          const flexWeight = stop.stay_days || 1;
                          const cs = stop.colorScheme;
                          return (
                            <div
                              key={stop.id}
                              style={{
                                ...styles.horizontalSegment,
                                flex: flexWeight,
                                backgroundColor: cs.light,
                                borderColor: cs.main,
                                color: cs.text,
                              }}
                            >
                              <div style={{ ...styles.segmentHeader, backgroundColor: cs.main }}>
                                <span style={styles.segmentCityName}>
                                  {stop.destination?.name || `Stop ${stop.stop_order}`}
                                </span>
                                <span style={styles.segmentDaysBadge}>{stop.stay_days}d</span>
                              </div>
                              <div style={styles.segmentBody}>
                                <span style={styles.segmentDates}>
                                  {stop.startDateFormatted} – {stop.endDateFormatted}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Detailed Sequential City Timeline Cards (Mobile & Detailed List) */}
                      <div style={styles.cityTimelineList}>
                        {stopsWithDates.map((stop, index) => {
                          const cs = stop.colorScheme;
                          const hasNextStop = index < stopsWithDates.length - 1;
                          const nextStop = hasNextStop ? stopsWithDates[index + 1] : null;

                          return (
                            <React.Fragment key={stop.id}>
                              <div
                                style={{
                                  ...styles.cityCard,
                                  borderLeftColor: cs.main,
                                }}
                              >
                                <div style={styles.cityCardHeader}>
                                  <div style={styles.cityTitleGroup}>
                                    <span
                                      style={{
                                        ...styles.cityOrderBadge,
                                        backgroundColor: cs.main,
                                      }}
                                    >
                                      Stop {stop.stop_order}
                                    </span>
                                    <h3 style={styles.cityTitle}>
                                      {stop.destination?.name}, {stop.destination?.country}
                                    </h3>
                                  </div>
                                  <span style={styles.cityDurationTag}>
                                    {stop.stay_days} {stop.stay_days === 1 ? 'Day' : 'Days'} ({stop.startDateFormatted} –{' '}
                                    {stop.endDateFormatted})
                                  </span>
                                </div>

                                <div style={styles.cityCardBody}>
                                  <div style={styles.activityPillsRow}>
                                    {stop.days.map((day) => (
                                      <div
                                        key={day.overallDayIndex}
                                        onClick={() => setSelectedDayData(day)}
                                        style={{
                                          ...styles.dayPill,
                                          backgroundColor: cs.light,
                                          borderColor: cs.border,
                                          color: cs.text,
                                        }}
                                      >
                                        <span style={styles.pillDayLabel}>
                                          Day {day.dayNumber} ({day.dateFormatted})
                                        </span>
                                        <span style={styles.pillCount}>
                                          {day.activities.length}{' '}
                                          {day.activities.length === 1 ? 'activity' : 'activities'}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              </div>

                              {/* Travel Transition Connector */}
                              {hasNextStop && (
                                <div style={styles.transitionConnector}>
                                  <div style={styles.transitionLine} />
                                  <span style={styles.transitionBadge}>
                                    ✈️ Travel Transition: {stop.destination?.name} → {nextStop.destination?.name}
                                  </span>
                                  <div style={styles.transitionLine} />
                                </div>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* SECTION 2: CALENDAR DAY-BY-DAY GRID */}
              {(viewMode === 'combined' || viewMode === 'calendar') && (
                <section style={styles.sectionCard}>
                  <div style={styles.sectionHeader}>
                    <h2 style={styles.sectionTitle}>Daily Schedule & Activity Grid 🗓️</h2>
                    <span style={styles.metaBadge}>{allDays.length} Total Days</span>
                  </div>

                  {allDays.length === 0 ? (
                    <p style={styles.emptyNotice}>No itinerary days scheduled yet.</p>
                  ) : (
                    <div style={styles.daysGrid}>
                      {allDays.map((day) => {
                        const cs = day.colorScheme;
                        return (
                          <div
                            key={day.overallDayIndex}
                            onClick={() => setSelectedDayData(day)}
                            style={{
                              ...styles.dayCard,
                              borderColor: cs.border,
                            }}
                          >
                            <div style={{ ...styles.dayCardHeader, backgroundColor: cs.main }}>
                              <span style={styles.dayCardDate}>{day.dateFormatted}</span>
                              <span style={styles.dayCardCity}>
                                Day {day.dayNumber} • {day.destination?.name}
                              </span>
                            </div>

                            <div style={styles.dayCardBody}>
                              {day.activities.length === 0 ? (
                                <div style={styles.emptyDayNotice}>No activities scheduled</div>
                              ) : (
                                <div style={styles.activitiesSnippetList}>
                                  {day.activities.map((act) => (
                                    <div key={act.id} style={styles.snippetItem}>
                                      <span style={styles.snippetTime}>{formatTime(act.start_time)}</span>
                                      <span style={styles.snippetTitle}>{act.display_name}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div style={styles.dayCardFooter}>
                              <span style={styles.clickPrompt}>Click to view details →</span>
                              {day.dayTotalCost > 0 && (
                                <span style={styles.dayCostTag}>${day.dayTotalCost.toFixed(2)}</span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      </main>

      {/* DAY EXPANSION MODAL */}
      {selectedDayData && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <div
              style={{
                ...styles.modalHeader,
                backgroundColor: selectedDayData.colorScheme.main,
              }}
            >
              <div>
                <span style={styles.modalHeaderSub}>
                  Day {selectedDayData.dayNumber} • {selectedDayData.destination?.name}, {selectedDayData.destination?.country}
                </span>
                <h2 style={styles.modalHeaderTitle}>{selectedDayData.fullDateFormatted}</h2>
              </div>
              <button onClick={() => setSelectedDayData(null)} style={styles.modalCloseBtn}>
                ✕
              </button>
            </div>

            <div style={styles.modalBody}>
              <h3 style={styles.modalSectionTitle}>Scheduled Activities & Agenda</h3>

              {selectedDayData.activities.length === 0 ? (
                <div style={styles.modalEmptyBox}>
                  <p>No activities scheduled for this day yet.</p>
                  <button
                    onClick={() => {
                      setSelectedDayData(null);
                      navigate(`/trips/${tripId}/itinerary`);
                    }}
                    style={styles.modalAddBtn}
                  >
                    + Add Activities in Builder
                  </button>
                </div>
              ) : (
                <div style={styles.modalActivitiesList}>
                  {selectedDayData.activities.map((act) => (
                    <div key={act.id} style={styles.modalActCard}>
                      <div style={styles.modalActHeader}>
                        <span style={styles.categoryBadge}>{act.category || 'SIGHTSEEING'}</span>
                        <div style={styles.modalActMeta}>
                          <span>⏰ {formatTime(act.start_time)}</span>
                          <span>⏱️ {formatDuration(act.duration_minutes)}</span>
                        </div>
                      </div>

                      <h4 style={styles.modalActTitle}>{act.display_name}</h4>

                      {act.notes && <p style={styles.modalActNotes}>📝 {act.notes}</p>}

                      <div style={styles.modalActFooter}>
                        <span style={styles.actCost}>
                          {parseFloat(act.cost || 0) === 0 ? 'Free' : `$${parseFloat(act.cost).toFixed(2)}`}
                        </span>
                        {act.is_completed && <span style={styles.completedBadge}>✓ Completed</span>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={styles.modalFooter}>
              <button onClick={() => setSelectedDayData(null)} style={styles.modalCloseFooterBtn}>
                Close
              </button>
              <button
                onClick={() => {
                  setSelectedDayData(null);
                  navigate(`/trips/${tripId}/itinerary`);
                }}
                style={styles.modalEditBuilderBtn}
              >
                ✏️ Edit in Builder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    backgroundColor: '#F7F1E5',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    color: '#1A1A1A',
  },
  main: {
    padding: '2rem 1.5rem 4rem',
  },
  container: {
    maxWidth: '1100px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  topBarRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
    marginBottom: '0.25rem',
  },
  tripSwitcherBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  switcherLabel: {
    fontSize: '0.875rem',
    fontWeight: 600,
    color: '#4B5563',
  },
  tripSelectDropdown: {
    backgroundColor: '#FFFFFF',
    border: '1.5px solid #D1D5DB',
    borderRadius: '8px',
    padding: '0.45rem 0.85rem',
    fontSize: '0.875rem',
    fontWeight: 600,
    color: '#0F2C59',
    outline: 'none',
    cursor: 'pointer',
  },
  breadcrumbRow: {
    marginBottom: '0.25rem',
  },
  backLink: {
    color: '#00A896',
    textDecoration: 'none',
    fontWeight: 600,
    fontSize: '0.9rem',
  },
  loadingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '4rem',
    textAlign: 'center',
    color: '#6B7280',
  },
  errorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '4rem 2rem',
    textAlign: 'center',
    color: '#991B1B',
  },
  headerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '2rem 2.25rem',
    boxShadow: '0 4px 20px rgba(15, 44, 89, 0.06)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1.25rem',
  },
  headerMain: {
    flex: 1,
  },
  badge: {
    display: 'inline-block',
    backgroundColor: '#E0F2FE',
    color: '#0369A1',
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: 600,
    marginBottom: '0.5rem',
  },
  title: {
    color: '#0F2C59',
    fontSize: '1.85rem',
    fontWeight: 800,
    margin: '0 0 0.4rem 0',
  },
  subtitle: {
    color: '#4B5563',
    fontSize: '0.925rem',
    margin: 0,
  },
  headerActions: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '0.75rem',
  },
  btnRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  exportBtn: {
    backgroundColor: '#FFFFFF',
    color: '#00A896',
    border: '1.5px solid #00A896',
    borderRadius: '8px',
    padding: '0.55rem 1rem',
    fontSize: '0.875rem',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  editBtn: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.6rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
  viewToggleGroup: {
    display: 'flex',
    backgroundColor: '#F3F4F6',
    borderRadius: '8px',
    padding: '0.25rem',
    gap: '0.25rem',
  },
  toggleBtn: {
    backgroundColor: 'transparent',
    color: '#4B5563',
    border: 'none',
    borderRadius: '6px',
    padding: '0.4rem 0.8rem',
    fontSize: '0.825rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  activeToggle: {
    backgroundColor: '#FFFFFF',
    color: '#0F2C59',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '1.75rem',
    boxShadow: '0 4px 15px rgba(15, 44, 89, 0.05)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1.5px solid #F3F4F6',
    paddingBottom: '0.85rem',
  },
  sectionTitle: {
    color: '#0F2C59',
    fontSize: '1.25rem',
    fontWeight: 700,
    margin: 0,
  },
  metaBadge: {
    backgroundColor: '#F3F4F6',
    color: '#374151',
    padding: '0.25rem 0.65rem',
    borderRadius: '20px',
    fontSize: '0.775rem',
    fontWeight: 600,
  },
  emptyNotice: {
    color: '#6B7280',
    textAlign: 'center',
    padding: '2rem',
  },
  timelineWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  horizontalBarContainer: {
    display: 'flex',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
    gap: '4px',
    backgroundColor: '#E5E7EB',
    padding: '4px',
  },
  horizontalSegment: {
    borderRadius: '8px',
    overflow: 'hidden',
    border: '1px solid',
    display: 'flex',
    flexDirection: 'column',
  },
  segmentHeader: {
    padding: '0.4rem 0.75rem',
    color: '#FFFFFF',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.85rem',
    fontWeight: 700,
  },
  segmentCityName: {
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  segmentDaysBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    padding: '0.1rem 0.4rem',
    borderRadius: '4px',
    fontSize: '0.725rem',
  },
  segmentBody: {
    padding: '0.5rem 0.75rem',
    textAlign: 'center',
    fontSize: '0.775rem',
    fontWeight: 600,
  },
  cityTimelineList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  cityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    border: '1px solid #E5E7EB',
    borderLeftWidth: '6px',
    padding: '1.25rem',
    boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
  },
  cityCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '0.5rem',
    marginBottom: '1rem',
  },
  cityTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
  },
  cityOrderBadge: {
    color: '#FFFFFF',
    padding: '0.2rem 0.55rem',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: 700,
  },
  cityTitle: {
    color: '#0F2C59',
    fontSize: '1.15rem',
    fontWeight: 700,
    margin: 0,
  },
  cityDurationTag: {
    fontSize: '0.85rem',
    color: '#4B5563',
    fontWeight: 600,
  },
  cityCardBody: {
    display: 'flex',
    flexDirection: 'column',
  },
  activityPillsRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.75rem',
  },
  dayPill: {
    borderRadius: '8px',
    border: '1px solid',
    padding: '0.6rem 0.85rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  pillDayLabel: {
    fontSize: '0.85rem',
    fontWeight: 700,
  },
  pillCount: {
    fontSize: '0.775rem',
    fontWeight: 500,
    opacity: 0.85,
  },
  transitionConnector: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '1rem',
    margin: '0.25rem 0',
  },
  transitionLine: {
    flex: 1,
    height: '1px',
    backgroundColor: '#D1D5DB',
  },
  transitionBadge: {
    fontSize: '0.775rem',
    color: '#6B7280',
    fontWeight: 600,
    backgroundColor: '#F3F4F6',
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
  },
  daysGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '1rem',
  },
  dayCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    border: '1px solid #E5E7EB',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    transition: 'transform 0.15s, box-shadow 0.15s',
  },
  dayCardHeader: {
    padding: '0.65rem 0.85rem',
    color: '#FFFFFF',
    display: 'flex',
    flexDirection: 'column',
  },
  dayCardDate: {
    fontSize: '1rem',
    fontWeight: 800,
  },
  dayCardCity: {
    fontSize: '0.75rem',
    opacity: 0.9,
    fontWeight: 600,
  },
  dayCardBody: {
    padding: '0.85rem',
    flex: 1,
    minHeight: '80px',
  },
  emptyDayNotice: {
    color: '#9CA3AF',
    fontSize: '0.8rem',
    fontStyle: 'italic',
  },
  activitiesSnippetList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  snippetItem: {
    fontSize: '0.775rem',
    display: 'flex',
    gap: '0.35rem',
    color: '#374151',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  snippetTime: {
    fontWeight: 700,
    color: '#0F2C59',
  },
  snippetTitle: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  dayCardFooter: {
    padding: '0.6rem 0.85rem',
    backgroundColor: '#F9FAFB',
    borderTop: '1px solid #F3F4F6',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  clickPrompt: {
    fontSize: '0.725rem',
    color: '#00A896',
    fontWeight: 600,
  },
  dayCostTag: {
    fontSize: '0.75rem',
    color: '#059669',
    fontWeight: 700,
  },
  primaryBtn: {
    display: 'inline-block',
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    fontWeight: 600,
    textDecoration: 'none',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 44, 89, 0.55)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    padding: '1.5rem',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    width: '100%',
    maxWidth: '520px',
    overflow: 'hidden',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)',
    maxHeight: '85vh',
    display: 'flex',
    flexDirection: 'column',
  },
  modalHeader: {
    padding: '1.25rem 1.5rem',
    color: '#FFFFFF',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  modalHeaderSub: {
    fontSize: '0.825rem',
    opacity: 0.9,
    fontWeight: 600,
  },
  modalHeaderTitle: {
    fontSize: '1.35rem',
    fontWeight: 800,
    margin: '0.2rem 0 0 0',
  },
  modalCloseBtn: {
    background: 'none',
    border: 'none',
    color: '#FFFFFF',
    fontSize: '1.2rem',
    cursor: 'pointer',
  },
  modalBody: {
    padding: '1.5rem',
    overflowY: 'auto',
    flex: 1,
  },
  modalSectionTitle: {
    color: '#0F2C59',
    fontSize: '1.05rem',
    fontWeight: 700,
    margin: '0 0 1rem 0',
  },
  modalEmptyBox: {
    textAlign: 'center',
    padding: '2rem 1rem',
    color: '#6B7280',
  },
  modalAddBtn: {
    marginTop: '0.75rem',
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '6px',
    padding: '0.5rem 1rem',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  modalActivitiesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
  },
  modalActCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: '10px',
    padding: '1rem',
    border: '1px solid #E5E7EB',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },
  modalActHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    padding: '0.15rem 0.5rem',
    borderRadius: '4px',
    fontSize: '0.7rem',
    fontWeight: 700,
  },
  modalActMeta: {
    fontSize: '0.775rem',
    color: '#4B5563',
    fontWeight: 600,
    display: 'flex',
    gap: '0.65rem',
  },
  modalActTitle: {
    color: '#0F2C59',
    fontSize: '1.05rem',
    fontWeight: 700,
    margin: 0,
  },
  modalActNotes: {
    color: '#4B5563',
    fontSize: '0.85rem',
    margin: 0,
  },
  modalActFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '0.25rem',
  },
  actCost: {
    fontSize: '0.85rem',
    color: '#00A896',
    fontWeight: 700,
  },
  completedBadge: {
    fontSize: '0.75rem',
    color: '#059669',
    fontWeight: 600,
  },
  modalFooter: {
    padding: '1rem 1.5rem',
    backgroundColor: '#F9FAFB',
    borderTop: '1px solid #E5E7EB',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.75rem',
  },
  modalCloseFooterBtn: {
    backgroundColor: '#E5E7EB',
    color: '#374151',
    border: 'none',
    borderRadius: '8px',
    padding: '0.6rem 1.25rem',
    fontSize: '0.875rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  modalEditBuilderBtn: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.6rem 1.25rem',
    fontSize: '0.875rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
};
