import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ShareModal from '../shared/ShareModal';

export default function ItinerarySummary({ itinerary, activeView, onViewChange }) {
  const navigate = useNavigate();
  const [showShareModal, setShowShareModal] = useState(false);

  if (!itinerary) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return 'TBD';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const stops = itinerary.stops || [];
  const totalDays = itinerary.total_duration_days || 1;
  const totalActivities = itinerary.total_activities || 0;
  const targetBudget = parseFloat(itinerary.target_budget || 0);
  const estimatedCost = parseFloat(itinerary.estimated_itinerary_cost || 0);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={styles.summaryContainer}>
      {/* Top Controls Row (Hidden in Print) */}
      <div style={styles.topControlRow} className="no-print">
        <div style={styles.viewToggleGroup}>
          <button
            type="button"
            onClick={() => onViewChange('list')}
            style={{
              ...styles.toggleBtn,
              backgroundColor: activeView === 'list' ? '#0F2C59' : '#FFFFFF',
              color: activeView === 'list' ? '#FFFFFF' : '#4B5563',
            }}
          >
            📋 List View
          </button>
          <button
            type="button"
            onClick={() => onViewChange('timeline')}
            style={{
              ...styles.toggleBtn,
              backgroundColor: activeView === 'timeline' ? '#0F2C59' : '#FFFFFF',
              color: activeView === 'timeline' ? '#FFFFFF' : '#4B5563',
            }}
          >
            ⏱️ Timeline View
          </button>
        </div>

        <div style={styles.actionButtons}>
          <button
            type="button"
            onClick={() => setShowShareModal(true)}
            style={styles.shareBtn}
            id="itinerary-summary-share-btn"
          >
            🔗 Share Trip
          </button>
          <button
            type="button"
            onClick={() => navigate(`/trips/${itinerary.trip_id}/calendar`)}
            style={styles.calendarBtn || styles.budgetBtn}
          >
            📅 Calendar
          </button>
          <button
            type="button"
            onClick={() => navigate(`/budget/${itinerary.trip_id}`)}
            style={styles.budgetBtn}
          >
            💰 Budget Planner
          </button>
          <button
            type="button"
            onClick={handlePrint}
            style={styles.printBtn}
            title="Print or Save as PDF"
          >
            🖨️ Print Itinerary
          </button>
          <button
            type="button"
            onClick={() => navigate(`/itinerary/${itinerary.trip_id}`)}
            style={styles.editBtn}
          >
            ✏️ Edit in Builder
          </button>
        </div>
      </div>

      {/* Main Banner Header */}
      <div style={styles.bannerCard}>
        <div style={styles.bannerHeader}>
          <div style={styles.badgeRow}>
            <span style={styles.viewBadge}>READ-ONLY ITINERARY</span>
            <span style={styles.daysBadge}>📅 {totalDays} {totalDays === 1 ? 'Day' : 'Days'}</span>
            <span style={styles.cityBadge}>📍 {stops.length} {stops.length === 1 ? 'City' : 'Cities'}</span>
          </div>

          <h1 style={styles.tripTitle}>{itinerary.trip_title}</h1>

          <div style={styles.dateRow}>
            <span>🗓️ Travel Window: {formatDate(itinerary.start_date)} — {formatDate(itinerary.end_date)}</span>
          </div>

          {itinerary.description && (
            <p style={styles.tripDescription}>{itinerary.description}</p>
          )}
        </div>

        {/* City Sequence Route Path */}
        {stops.length > 0 && (
          <div style={styles.routeContainer}>
            <div style={styles.routeLabel}>ROUTE SEQUENCE</div>
            <div style={styles.routePath}>
              {stops.map((stop, idx) => (
                <React.Fragment key={stop.id}>
                  <div style={styles.routeStopNode}>
                    <span style={styles.routeStopNum}>#{idx + 1}</span>
                    <span style={styles.routeCityName}>
                      {stop.destination_details?.name || 'City'}
                    </span>
                    <span style={styles.routeStopDays}>
                      ({stop.stay_days}d)
                    </span>
                  </div>
                  {idx < stops.length - 1 && (
                    <span style={styles.routeArrow}>→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}

        {/* Quick Metrics Bar */}
        <div style={styles.metricsBar}>
          <div
            style={{ ...styles.metricItem, cursor: 'pointer' }}
            onClick={() => navigate(`/budget/${itinerary.trip_id}`)}
            title="Open Budget Planner"
          >
            <span style={styles.metricLabel}>Total Estimated Cost (Open Budget →)</span>
            <span style={styles.metricValue}>${estimatedCost.toFixed(2)}</span>
          </div>
          {targetBudget > 0 && (
            <>
              <div style={styles.metricDivider}></div>
              <div
                style={{ ...styles.metricItem, cursor: 'pointer' }}
                onClick={() => navigate(`/budget/${itinerary.trip_id}`)}
                title="Open Budget Planner"
              >
                <span style={styles.metricLabel}>Target Budget</span>
                <span style={styles.metricValue}>${targetBudget.toFixed(2)}</span>
              </div>
            </>
          )}
          <div style={styles.metricDivider}></div>
          <div style={styles.metricItem}>
            <span style={styles.metricLabel}>Scheduled Activities</span>
            <span style={styles.metricValue}>{totalActivities} Items</span>
          </div>
        </div>
      </div>

      {/* Share Trip Modal */}
      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        tripId={itinerary.trip_id}
        tripTitle={itinerary.trip_title}
      />
    </div>
  );
}

const styles = {
  summaryContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  topControlRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  viewToggleGroup: {
    display: 'flex',
    backgroundColor: '#FFFFFF',
    padding: '0.25rem',
    borderRadius: '10px',
    border: '1px solid #D1D5DB',
    boxShadow: '0 2px 5px rgba(0, 0, 0, 0.04)',
  },
  toggleBtn: {
    border: 'none',
    padding: '0.5rem 1.15rem',
    borderRadius: '8px',
    fontSize: '0.88rem',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  actionButtons: {
    display: 'flex',
    gap: '0.75rem',
    flexWrap: 'wrap',
  },
  shareBtn: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '8px',
    padding: '0.55rem 1.25rem',
    fontSize: '0.88rem',
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(15, 44, 89, 0.2)',
  },
  budgetBtn: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.55rem 1.25rem',
    fontSize: '0.88rem',
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0, 168, 150, 0.3)',
  },
  printBtn: {
    backgroundColor: '#FFFFFF',
    color: '#0F2C59',
    border: '1px solid #D1D5DB',
    borderRadius: '8px',
    padding: '0.55rem 1.15rem',
    fontSize: '0.88rem',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.05)',
  },
  editBtn: {
    backgroundColor: '#F86F03',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.55rem 1.25rem',
    fontSize: '0.88rem',
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(248, 111, 3, 0.3)',
  },
  bannerCard: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    borderRadius: '16px',
    padding: '2rem',
    boxShadow: '0 8px 24px rgba(15, 44, 89, 0.15)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  bannerHeader: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  badgeRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    flexWrap: 'wrap',
  },
  viewBadge: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    fontSize: '0.72rem',
    fontWeight: 800,
    letterSpacing: '0.05em',
    padding: '0.2rem 0.6rem',
    borderRadius: '6px',
  },
  daysBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    color: '#FFFFFF',
    fontSize: '0.75rem',
    fontWeight: 600,
    padding: '0.2rem 0.6rem',
    borderRadius: '6px',
  },
  cityBadge: {
    backgroundColor: 'rgba(248, 111, 3, 0.35)',
    color: '#FED7AA',
    fontSize: '0.75rem',
    fontWeight: 600,
    padding: '0.2rem 0.6rem',
    borderRadius: '6px',
  },
  tripTitle: {
    fontSize: '2.2rem',
    fontWeight: 800,
    margin: '0.25rem 0',
    lineHeight: 1.15,
  },
  dateRow: {
    fontSize: '1rem',
    color: '#E2E8F0',
    fontWeight: 500,
  },
  tripDescription: {
    fontSize: '0.92rem',
    color: '#CBD5E1',
    lineHeight: 1.5,
    margin: '0.5rem 0 0 0',
    maxWidth: '800px',
  },
  routeContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: '12px',
    padding: '1rem 1.25rem',
    border: '1px solid rgba(255, 255, 255, 0.12)',
  },
  routeLabel: {
    fontSize: '0.7rem',
    color: '#94A3B8',
    letterSpacing: '0.05em',
    fontWeight: 700,
    marginBottom: '0.6rem',
  },
  routePath: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flexWrap: 'wrap',
  },
  routeStopNode: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    padding: '0.35rem 0.75rem',
    borderRadius: '8px',
  },
  routeStopNum: {
    fontSize: '0.75rem',
    fontWeight: 800,
    color: '#FED7AA',
  },
  routeCityName: {
    fontSize: '0.9rem',
    fontWeight: 700,
    color: '#FFFFFF',
  },
  routeStopDays: {
    fontSize: '0.75rem',
    color: '#CBD5E1',
  },
  routeArrow: {
    fontSize: '1.1rem',
    color: '#00A896',
    fontWeight: 800,
  },
  metricsBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderRadius: '10px',
    padding: '0.85rem 1.25rem',
    flexWrap: 'wrap',
  },
  metricItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.15rem',
  },
  metricLabel: {
    fontSize: '0.72rem',
    color: '#94A3B8',
    textTransform: 'uppercase',
    fontWeight: 700,
    letterSpacing: '0.04em',
  },
  metricValue: {
    fontSize: '1.15rem',
    fontWeight: 800,
    color: '#FFFFFF',
  },
  metricDivider: {
    width: '1px',
    height: '28px',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
};
