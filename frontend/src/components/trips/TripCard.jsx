import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function TripCard({ trip, onEdit, onDelete }) {
  const navigate = useNavigate();
  if (!trip) return null;

  const handleCardClick = (e) => {
    // If clicking on an action button, do not trigger card navigation
    if (e.target.closest('button')) return;
    navigate(`/trips/${trip.id}`);
  };

  const getStatusBadgeStyle = (status) => {
    switch (status?.toUpperCase()) {
      case 'PLANNED':
        return { backgroundColor: '#0F2C59', color: '#FFFFFF' };
      case 'ACTIVE':
        return { backgroundColor: '#00A896', color: '#FFFFFF' };
      case 'COMPLETED':
        return { backgroundColor: '#10B981', color: '#FFFFFF' };
      case 'CANCELLED':
        return { backgroundColor: '#EF4444', color: '#FFFFFF' };
      default:
        return { backgroundColor: '#6B7280', color: '#FFFFFF' };
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateString;
    }
  };

  return (
    <div
      onClick={handleCardClick}
      style={styles.card}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleCardClick(e)}
    >
      <div
        style={{
          ...styles.cover,
          backgroundImage: trip.cover_image_url
            ? `url(${trip.cover_image_url})`
            : 'linear-gradient(135deg, #0F2C59 0%, #00A896 100%)',
        }}
      >
        <div style={styles.topBadges}>
          <span style={{ ...styles.statusBadge, ...getStatusBadgeStyle(trip.status) }}>
            {trip.status || 'PLANNED'}
          </span>
        </div>
      </div>

      <div style={styles.body}>
        <h3 style={styles.title}>{trip.title}</h3>
        {trip.description && <p style={styles.description}>{trip.description}</p>}

        <div style={styles.metaRow}>
          <span style={styles.metaItem}>
            📅 {formatDate(trip.start_date)} - {formatDate(trip.end_date)}
          </span>
          {trip.stops_count !== undefined && trip.stops_count > 0 && (
            <span style={styles.metaItem}>
              📍 {trip.stops_count} {trip.stops_count === 1 ? 'stop' : 'stops'}
            </span>
          )}
        </div>

        <div style={styles.budgetRow}>
          <span style={styles.budgetLabel}>Budget: </span>
          <strong style={styles.budgetValue}>
            ${parseFloat(trip.target_budget || 0).toLocaleString()}
          </strong>
        </div>

        <div style={styles.footer}>
          <span style={styles.viewLink}>
            {trip.status === 'COMPLETED' ? 'View Trip Summary →' : (trip.stops_count === 0 ? 'Continue Planning →' : 'View Itinerary →')}
          </span>

          <div style={styles.actionButtons}>
            {onEdit && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(trip);
                }}
                style={styles.editBtn}
                title="Edit Trip Details"
              >
                ✏️ Edit
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(trip);
                }}
                style={styles.deleteBtn}
                title="Delete Trip"
              >
                🗑️ Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    overflow: 'hidden',
    boxShadow: '0 4px 15px rgba(15, 44, 89, 0.06)',
    display: 'flex',
    flexDirection: 'column',
    cursor: 'pointer',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    border: '1px solid rgba(0, 0, 0, 0.05)',
  },
  cover: {
    height: '160px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
    padding: '0.85rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  topBadges: {
    display: 'flex',
    gap: '0.5rem',
    marginLeft: 'auto',
  },
  statusBadge: {
    padding: '0.3rem 0.75rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 700,
    letterSpacing: '0.03em',
    boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
  },
  body: {
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
  },
  title: {
    color: '#0F2C59',
    fontSize: '1.15rem',
    fontWeight: 700,
    margin: '0 0 0.4rem 0',
  },
  description: {
    color: '#6B7280',
    fontSize: '0.85rem',
    lineHeight: 1.4,
    margin: '0 0 0.85rem 0',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  metaRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.75rem',
    marginTop: 'auto',
    marginBottom: '0.65rem',
  },
  metaItem: {
    fontSize: '0.825rem',
    color: '#4B5563',
    fontWeight: 500,
  },
  budgetRow: {
    fontSize: '0.85rem',
    color: '#374151',
    marginBottom: '0.85rem',
  },
  budgetLabel: {
    color: '#6B7280',
  },
  budgetValue: {
    color: '#0F2C59',
    fontWeight: 700,
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTop: '1px solid #F3F4F6',
    paddingTop: '0.85rem',
  },
  viewLink: {
    color: '#00A896',
    fontSize: '0.85rem',
    fontWeight: 600,
  },
  actionButtons: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  editBtn: {
    backgroundColor: '#F3F4F6',
    color: '#374151',
    border: '1px solid #D1D5DB',
    borderRadius: '6px',
    padding: '0.3rem 0.6rem',
    fontSize: '0.75rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  deleteBtn: {
    backgroundColor: '#FEF2F2',
    color: '#DC2626',
    border: '1px solid #FECACA',
    borderRadius: '6px',
    padding: '0.3rem 0.6rem',
    fontSize: '0.75rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
};
