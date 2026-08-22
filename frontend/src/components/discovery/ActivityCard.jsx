import React from 'react';

export default function ActivityCard({ activity, onAddActivity }) {
  if (!activity) return null;

  const formatDuration = (mins) => {
    if (!mins) return '60 mins';
    if (mins >= 60) {
      const hours = Math.floor(mins / 60);
      const remainingMins = mins % 60;
      return remainingMins > 0 ? `${hours}h ${remainingMins}m` : `${hours} hrs`;
    }
    return `${mins} mins`;
  };

  const getCategoryColor = (cat) => {
    switch (cat?.toUpperCase()) {
      case 'CULTURE':
        return { bg: '#EDE9FE', text: '#6D28D9' };
      case 'FOOD':
        return { bg: '#FEF3C7', text: '#B45309' };
      case 'ADVENTURE':
        return { bg: '#DCFCE7', text: '#15803D' };
      case 'SIGHTSEEING':
        return { bg: '#E0F2FE', text: '#0369A1' };
      case 'RELAXATION':
        return { bg: '#FCE7F3', text: '#BE185D' };
      default:
        return { bg: '#F3F4F6', text: '#4B5563' };
    }
  };

  const catColors = getCategoryColor(activity.category);
  const cost = parseFloat(activity.estimated_cost || 0);

  return (
    <div style={styles.card} className="group hover:shadow-xl transition-all duration-200">
      {/* Activity Cover Image */}
      <div
        style={{
          ...styles.cover,
          backgroundImage: activity.image_url
            ? `url(${activity.image_url})`
            : 'linear-gradient(135deg, #0F2C59 0%, #00A896 100%)',
        }}
      >
        <div style={styles.topBadges}>
          <span
            style={{
              ...styles.categoryBadge,
              backgroundColor: catColors.bg,
              color: catColors.text,
            }}
          >
            {activity.category_display || activity.category}
          </span>
          {activity.rating && (
            <span style={styles.ratingBadge}>
              ⭐ {parseFloat(activity.rating).toFixed(1)}
            </span>
          )}
        </div>
      </div>

      {/* Card Content */}
      <div style={styles.body}>
        <div style={styles.cityLocation}>
          📍 {activity.destination_name || 'Destination'}{activity.country ? `, ${activity.country}` : ''}
        </div>

        <h3 style={styles.title}>{activity.name}</h3>

        {activity.description && (
          <p style={styles.description}>{activity.description}</p>
        )}

        {/* Specs Row */}
        <div style={styles.specsRow}>
          <div style={styles.specItem}>
            <span style={styles.specLabel}>Duration</span>
            <span style={styles.specVal}>⏱️ {formatDuration(activity.estimated_duration_minutes)}</span>
          </div>

          <div style={styles.specItem}>
            <span style={styles.specLabel}>Est. Cost</span>
            <span style={styles.costVal}>
              {cost === 0 ? 'Free' : `$${cost.toFixed(2)}`}
            </span>
          </div>
        </div>

        {/* Action Button */}
        <button
          type="button"
          onClick={() => onAddActivity && onAddActivity(activity)}
          style={styles.addBtn}
          className="w-full py-2.5 px-4 bg-[#0F2C59] hover:bg-[#00A896] text-white font-semibold rounded-lg shadow-md transition-colors"
        >
          + Add to Itinerary
        </button>
      </div>
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 4px 15px rgba(15, 44, 89, 0.06)',
    display: 'flex',
    flexDirection: 'column',
    border: '1px solid rgba(0, 0, 0, 0.06)',
  },
  cover: {
    height: '160px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
    padding: '0.85rem',
  },
  topBadges: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    padding: '0.25rem 0.65rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 700,
    letterSpacing: '0.02em',
  },
  ratingBadge: {
    backgroundColor: 'rgba(15, 44, 89, 0.85)',
    color: '#FFFFFF',
    padding: '0.25rem 0.5rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 700,
  },
  body: {
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    gap: '0.65rem',
  },
  cityLocation: {
    fontSize: '0.8rem',
    color: '#00A896',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.03em',
  },
  title: {
    color: '#0F2C59',
    fontSize: '1.15rem',
    fontWeight: 700,
    margin: 0,
    lineHeight: 1.3,
  },
  description: {
    color: '#6B7280',
    fontSize: '0.85rem',
    lineHeight: 1.4,
    margin: 0,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  specsRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    padding: '0.65rem 0.85rem',
    borderRadius: '8px',
    marginTop: 'auto',
    marginBottom: '0.25rem',
  },
  specItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.1rem',
  },
  specLabel: {
    fontSize: '0.7rem',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    fontWeight: 600,
  },
  specVal: {
    fontSize: '0.85rem',
    color: '#374151',
    fontWeight: 600,
  },
  costVal: {
    fontSize: '0.95rem',
    color: '#0F2C59',
    fontWeight: 800,
  },
  addBtn: {
    marginTop: '0.5rem',
    cursor: 'pointer',
    border: 'none',
  },
};
