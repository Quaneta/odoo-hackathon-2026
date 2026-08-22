import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import ShareModal from '../shared/ShareModal';

export default function ItineraryHeader({ itinerary, loading, onRefresh }) {
  const navigate = useNavigate();
  const [showShareModal, setShowShareModal] = useState(false);

  if (!itinerary && loading) {
    return (
      <div style={styles.headerSkeleton}>
        <div style={styles.skeletonTitle}></div>
        <div style={styles.skeletonSubtitle}></div>
      </div>
    );
  }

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

  const targetBudget = parseFloat(itinerary.target_budget || 0);
  const estimatedCost = parseFloat(itinerary.estimated_itinerary_cost || 0);
  const totalDays = itinerary.total_duration_days || 1;
  const totalCities = itinerary.total_cities || (itinerary.stops ? itinerary.stops.length : 0);
  const totalActivities = itinerary.total_activities || 0;

  const isOverBudget = targetBudget > 0 && estimatedCost > targetBudget;

  return (
    <header style={styles.headerContainer}>
      {/* Breadcrumb & Navigation */}
      <div style={styles.topRow}>
        <Link to={`/trips/${itinerary.trip_id}`} style={styles.backLink}>
          ← Back to Trip Overview
        </Link>

        <div style={styles.topActions}>
          <button
            onClick={() => setShowShareModal(true)}
            style={styles.actionBtnOutline}
            id="itinerary-header-share-btn"
            title="Share this trip publicly"
          >
            🔗 Share Trip
          </button>
          <button
            onClick={() => navigate(`/trips/${itinerary.trip_id}/calendar`)}
            style={styles.actionBtnOutline}
            title="Open Calendar and Duration Timeline"
          >
            📅 Calendar
          </button>
          <button
            onClick={() => navigate(`/itinerary/${itinerary.trip_id}/view`)}
            style={styles.actionBtnOutline}
            title="Open clean read-only summary"
          >
            👀 View Itinerary
          </button>
          <button
            onClick={() => navigate('/discover/activities')}
            style={styles.actionBtnOutline}
            title="Browse more activities"
          >
            🎯 Discover
          </button>
          <button
            onClick={() => navigate(`/trips/${itinerary.trip_id}`)}
            style={styles.actionBtnPrimary}
          >
            Trip Details
          </button>
        </div>
      </div>

      {/* Main Trip Title & Highlights */}
      <div style={styles.mainInfo}>
        <div style={styles.titleSection}>
          <div style={styles.badgeRow}>
            <span style={styles.builderBadge}>⚡ ITINERARY BUILDER</span>
            <span style={styles.daysBadge}>📅 {totalDays} {totalDays === 1 ? 'Day' : 'Days'}</span>
            <span style={styles.cityBadge}>📍 {totalCities} {totalCities === 1 ? 'City' : 'Cities'}</span>
          </div>
          <h1 style={styles.tripTitle}>{itinerary.trip_title}</h1>
          <p style={styles.dateRange}>
            🗓️ {formatDate(itinerary.start_date)} — {formatDate(itinerary.end_date)}
            {itinerary.description && <span style={styles.descSnippet}> • {itinerary.description}</span>}
          </p>
        </div>

        {/* Quick Cost / Budget Metric Card */}
        <div style={styles.budgetCard}>
          <div style={styles.budgetCol}>
            <span style={styles.budgetLabel}>Estimated Activities Cost</span>
            <span style={{ ...styles.budgetValue, color: isOverBudget ? '#EF4444' : '#00A896' }}>
              ${estimatedCost.toFixed(2)}
            </span>
          </div>

          <div style={styles.divider}></div>

          <div style={styles.budgetCol}>
            <span style={styles.budgetLabel}>Target Budget</span>
            <span style={styles.budgetValue}>
              ${targetBudget > 0 ? targetBudget.toFixed(2) : '—'}
            </span>
          </div>

          <div style={styles.divider}></div>

          <div style={styles.budgetCol}>
            <span style={styles.budgetLabel}>Total Scheduled</span>
            <span style={styles.budgetValue}>{totalActivities} Items</span>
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
    </header>
  );
}

const styles = {
  headerContainer: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    borderRadius: '16px',
    padding: '1.75rem 2rem',
    boxShadow: '0 8px 24px rgba(15, 44, 89, 0.18)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  topRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  backLink: {
    color: '#00A896',
    textDecoration: 'none',
    fontWeight: 700,
    fontSize: '0.9rem',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: '0.4rem 0.85rem',
    borderRadius: '8px',
    transition: 'background 0.2s',
  },
  topActions: {
    display: 'flex',
    gap: '0.75rem',
  },
  actionBtnOutline: {
    backgroundColor: 'transparent',
    color: '#FFFFFF',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '8px',
    padding: '0.5rem 1rem',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  actionBtnPrimary: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.5rem 1.15rem',
    fontSize: '0.85rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
  mainInfo: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1.5rem',
  },
  titleSection: {
    flex: '1 1 450px',
  },
  badgeRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    marginBottom: '0.6rem',
    flexWrap: 'wrap',
  },
  builderBadge: {
    backgroundColor: '#F86F03',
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
    backgroundColor: 'rgba(0, 168, 150, 0.35)',
    color: '#E0F2FE',
    fontSize: '0.75rem',
    fontWeight: 600,
    padding: '0.2rem 0.6rem',
    borderRadius: '6px',
  },
  tripTitle: {
    fontSize: '2rem',
    fontWeight: 800,
    margin: '0 0 0.4rem 0',
    lineHeight: 1.2,
  },
  dateRange: {
    fontSize: '0.95rem',
    color: '#E5E7EB',
    margin: 0,
  },
  descSnippet: {
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  budgetCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    backdropFilter: 'blur(8px)',
    borderRadius: '12px',
    border: '1px solid rgba(255, 255, 255, 0.15)',
    padding: '1rem 1.25rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
    flexWrap: 'wrap',
  },
  budgetCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
  },
  budgetLabel: {
    fontSize: '0.72rem',
    color: '#D1D5DB',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    fontWeight: 600,
  },
  budgetValue: {
    fontSize: '1.2rem',
    fontWeight: 800,
    color: '#FFFFFF',
  },
  divider: {
    width: '1px',
    height: '32px',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  headerSkeleton: {
    backgroundColor: '#0F2C59',
    borderRadius: '16px',
    padding: '3rem 2rem',
  },
  skeletonTitle: {
    height: '2rem',
    width: '50%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: '8px',
    marginBottom: '1rem',
  },
  skeletonSubtitle: {
    height: '1rem',
    width: '30%',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: '6px',
  },
};
