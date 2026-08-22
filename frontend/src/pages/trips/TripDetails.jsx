import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import tripService from '../../services/tripService';
import itineraryService from '../../services/itineraryService';
import ShareModal from '../../components/shared/ShareModal';

export default function TripDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  // Share modal state
  const [showShareModal, setShowShareModal] = useState(false);

  // Delete trip modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Remove activity modal state
  const [activityToRemove, setActivityToRemove] = useState(null);
  const [removingActivity, setRemovingActivity] = useState(false);

  const fetchTripDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const [tripData, itineraryData] = await Promise.all([
        tripService.getTripById(id),
        itineraryService.getTripItinerary(id).catch(() => null),
      ]);
      setTrip(tripData);
      setItinerary(itineraryData);
    } catch (err) {
      console.error('Error fetching trip details:', err);
      setError('Could not load trip details. It may not exist or you do not have permission to view it.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchTripDetails();
  }, [id]);

  const handleDeleteConfirm = async () => {
    if (!trip) return;
    setDeleting(true);
    setDeleteError('');

    try {
      await tripService.deleteTrip(trip.id);
      navigate('/trips', { replace: true });
    } catch (err) {
      console.error('Error deleting trip:', err);
      setDeleteError('Failed to delete trip. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const handleRemoveActivityConfirm = async () => {
    if (!activityToRemove) return;
    setRemovingActivity(true);
    try {
      await itineraryService.removeActivityFromItinerary(activityToRemove.id);
      setToastMessage('✓ Activity removed from itinerary.');
      setTimeout(() => setToastMessage(''), 3000);
      setActivityToRemove(null);
      // Refresh itinerary
      fetchTripDetails();
    } catch (err) {
      console.error('Error removing activity:', err);
      alert('Failed to remove activity. Please try again.');
    } finally {
      setRemovingActivity(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'TBD';
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateString;
    }
  };

  const calculateDays = (start, end) => {
    if (!start || !end) return null;
    const d1 = new Date(start);
    const d2 = new Date(end);
    const diffTime = Math.abs(d2 - d1);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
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

  const tripDays = calculateDays(trip?.start_date, trip?.end_date);
  const targetBudget = parseFloat(trip?.target_budget || 0);
  const actualExpenses = parseFloat(trip?.total_actual_expenses || 0);
  const remainingBudget = Math.max(0, targetBudget - actualExpenses);
  const stops = itinerary?.stops || [];

  return (
    <div style={styles.page}>
      <Navbar />

      <main style={styles.main}>
        <div style={styles.container}>
          {/* Top Breadcrumb Header */}
          <div style={styles.navHeader}>
            <Link to="/trips" style={styles.backLink}>
              ← Back to My Trips
            </Link>
          </div>

          {toastMessage && <div style={styles.toast}>{toastMessage}</div>}

          {loading ? (
            <div style={styles.loadingBox}>
              <p>Loading journey details...</p>
            </div>
          ) : error ? (
            <div style={styles.errorBox}>
              <h3>Trip Not Found</h3>
              <p>{error}</p>
              <Link to="/trips" style={styles.primaryBtn}>
                Return to My Trips
              </Link>
            </div>
          ) : trip ? (
            <>
              {/* Hero Banner Header */}
              <div
                style={{
                  ...styles.heroBanner,
                  backgroundImage: trip.cover_image_url
                    ? `linear-gradient(to bottom, rgba(15,44,89,0.3), rgba(15,44,89,0.85)), url(${trip.cover_image_url})`
                    : 'linear-gradient(135deg, #0F2C59 0%, #00A896 100%)',
                }}
              >
                <div style={styles.heroContent}>
                  <div style={styles.heroBadges}>
                    <span style={{ ...styles.statusBadge, ...getStatusBadgeStyle(trip.status) }}>
                      {trip.status || 'PLANNED'}
                    </span>
                    {tripDays && (
                      <span style={styles.durationBadge}>
                        ⏱️ {tripDays} {tripDays === 1 ? 'Day' : 'Days'}
                      </span>
                    )}
                  </div>

                  <h1 style={styles.heroTitle}>{trip.title}</h1>

                  <div style={styles.heroDates}>
                    📅 {formatDate(trip.start_date)} — {formatDate(trip.end_date)}
                  </div>

                  <div style={styles.heroActions}>
                    <button
                      onClick={() => setShowShareModal(true)}
                      style={styles.shareBtn}
                      id="trip-details-share-btn"
                    >
                      🔗 Share Trip
                    </button>
                    <button
                      onClick={() => navigate(`/budget/${trip.id}`)}
                      style={styles.budgetBtn}
                      id="trip-details-budget-btn"
                    >
                      💰 Budget Planner
                    </button>
                    <button
                      onClick={() => navigate(`/itinerary/${trip.id}/view`)}
                      style={styles.viewSummaryBtn}
                    >
                      📋 View Itinerary
                    </button>
                    <button
                      onClick={() => navigate(`/itinerary/${trip.id}`)}
                      style={styles.builderBtn}
                    >
                      ⚡ Builder
                    </button>
                    <button
                      onClick={() => navigate(`/trips/${trip.id}/edit`)}
                      style={styles.editBtn}
                    >
                      ✏️ Edit Details
                    </button>
                    <button
                      onClick={() => navigate(`/discover/activities`)}
                      style={styles.exploreActBtn}
                    >
                      🎯 Discover Activities
                    </button>
                    <button
                      onClick={() => setShowDeleteModal(true)}
                      style={styles.deleteBtn}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              </div>

              {/* Metric Quick-Stats Row */}
              <section style={styles.statsGrid}>
                <div
                  style={{ ...styles.statCard, cursor: 'pointer' }}
                  onClick={() => navigate(`/budget/${trip.id}`)}
                  title="Click to open Budget Planner"
                >
                  <span style={styles.statEmoji}>🎯</span>
                  <div>
                    <div style={styles.statValue}>${targetBudget.toLocaleString()}</div>
                    <div style={styles.statLabel}>Target Budget (Open Planner →)</div>
                  </div>
                </div>

                <div
                  style={{ ...styles.statCard, cursor: 'pointer' }}
                  onClick={() => navigate(`/budget/${trip.id}`)}
                  title="Click to open Budget Planner"
                >
                  <span style={styles.statEmoji}>💸</span>
                  <div>
                    <div style={styles.statValue}>${actualExpenses.toLocaleString()}</div>
                    <div style={styles.statLabel}>Spent / Actual (Open Planner →)</div>
                  </div>
                </div>

                <div style={styles.statCard}>
                  <span style={styles.statEmoji}>✨</span>
                  <div>
                    <div style={styles.statValue}>${remainingBudget.toLocaleString()}</div>
                    <div style={styles.statLabel}>Remaining Balance</div>
                  </div>
                </div>

                <div style={styles.statCard}>
                  <span style={styles.statEmoji}>📍</span>
                  <div>
                    <div style={styles.statValue}>{stops.length || trip.stops_count || 0}</div>
                    <div style={styles.statLabel}>City Stops</div>
                  </div>
                </div>
              </section>

              {/* Overview & Description */}
              {trip.description && (
                <div style={styles.card}>
                  <h3 style={styles.cardTitle}>Trip Overview & Notes</h3>
                  <p style={styles.cardText}>{trip.description}</p>
                </div>
              )}

              {/* Itinerary Stops & Scheduled Activities */}
              <section style={styles.itinerarySection}>
                <div style={styles.sectionHeader}>
                  <div>
                    <h2 style={styles.sectionTitle}>Itinerary & Scheduled Activities 🗓️</h2>
                    <p style={styles.sectionSubtitle}>
                      Manage city stops and day-by-day activities attached to this journey.
                    </p>
                  </div>
                  <div style={styles.headerBtnGroup}>
                    <button
                      onClick={() => navigate(`/trips/${trip.id}/calendar`)}
                      style={styles.openBuilderCta}
                    >
                      📅 Calendar & Timeline
                    </button>
                    <button
                      onClick={() => navigate(`/itinerary/${trip.id}`)}
                      style={styles.addActivitiesCta}
                    >
                      ⚡ Edit Itinerary Builder
                    </button>
                  </div>
                </div>

                {stops.length === 0 ? (
                  <div style={styles.emptyStopsCard}>
                    <div style={styles.emptyIcon}>📍</div>
                    <h4 style={styles.emptyTitle}>No city stops added yet</h4>
                    <p style={styles.emptyText}>
                      Discover destinations or browse curated activities to start filling your daily itinerary.
                    </p>
                    <div style={styles.emptyActions}>
                      <button
                        onClick={() => navigate('/discover')}
                        style={styles.secondaryBtn}
                      >
                        🌍 Browse Destinations
                      </button>
                      <button
                        onClick={() => navigate('/discover/activities')}
                        style={styles.primaryBtn}
                      >
                        🎯 Browse Activities
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={styles.stopsList}>
                    {stops.map((stop) => (
                      <div key={stop.id} style={styles.stopCard}>
                        {/* Stop Header */}
                        <div style={styles.stopHeader}>
                          <div>
                            <span style={styles.stopBadge}>Stop {stop.stop_order}</span>
                            <h3 style={styles.stopCityName}>
                              {stop.destination_details?.name || 'City'}
                              {stop.destination_details?.country ? `, ${stop.destination_details.country}` : ''}
                            </h3>
                            <span style={styles.stopMeta}>
                              ⏱️ Stay Duration: {stop.stay_days} {stop.stay_days === 1 ? 'day' : 'days'}
                            </span>
                          </div>

                          <button
                            onClick={() =>
                              navigate(
                                `/discover/activities?destination=${stop.destination_details?.city_code || stop.destination_details?.name}&trip_id=${trip.id}&stop_id=${stop.id}`
                              )
                            }
                            style={styles.stopAddActBtn}
                          >
                            + Add Activities in {stop.destination_details?.name}
                          </button>
                        </div>

                        {/* Stop Itinerary Items */}
                        <div style={styles.itemsContainer}>
                          {(!stop.itinerary_items || stop.itinerary_items.length === 0) ? (
                            <div style={styles.noItemsNotice}>
                              <span>No activities scheduled for this stop yet.</span>
                              <Link
                                to={`/discover/activities?destination=${stop.destination_details?.city_code || stop.destination_details?.name}`}
                                style={styles.browseLink}
                              >
                                Find activities in {stop.destination_details?.name} →
                              </Link>
                            </div>
                          ) : (
                            <div style={styles.itemsList}>
                              {stop.itinerary_items.map((item) => (
                                <div key={item.id} style={styles.itemRow}>
                                  <div style={styles.itemDayBadge}>
                                    Day {item.day_number}
                                  </div>

                                  <div style={styles.itemDetails}>
                                    <div style={styles.itemName}>
                                      {item.display_name}
                                    </div>
                                    <div style={styles.itemMeta}>
                                      <span>🏷️ {item.category}</span>
                                      {item.start_time && <span>⏰ {item.start_time.slice(0, 5)}</span>}
                                      <span>⏱️ {item.duration_minutes}m</span>
                                      <span>💰 ${parseFloat(item.cost || 0).toFixed(2)}</span>
                                      {item.notes && <span style={styles.itemNotes}>📝 {item.notes}</span>}
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => setActivityToRemove(item)}
                                    style={styles.removeActBtn}
                                    title="Remove from itinerary"
                                  >
                                    🗑️ Remove
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          ) : null}
        </div>
      </main>

      {/* Delete Trip Confirmation Modal */}
      {showDeleteModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <div style={styles.modalIcon}>⚠️</div>
            <h3 style={styles.modalTitle}>Delete Trip</h3>
            <p style={styles.modalText}>
              Are you sure you want to delete <strong>"{trip?.title}"</strong>?
              This action cannot be undone.
            </p>

            {deleteError && <div style={styles.errorBanner}>{deleteError}</div>}

            <div style={styles.modalActions}>
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                style={styles.cancelBtn}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                style={styles.confirmDeleteBtn}
                disabled={deleting}
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Remove Activity Confirmation Modal */}
      {activityToRemove && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <div style={styles.modalIcon}>🗑️</div>
            <h3 style={styles.modalTitle}>Remove Activity</h3>
            <p style={styles.modalText}>
              Remove <strong>"{activityToRemove.display_name}"</strong> (Day {activityToRemove.day_number}) from your itinerary?
              The master activity will remain available in Activity Discovery.
            </p>

            <div style={styles.modalActions}>
              <button
                type="button"
                onClick={() => setActivityToRemove(null)}
                style={styles.cancelBtn}
                disabled={removingActivity}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRemoveActivityConfirm}
                style={styles.confirmDeleteBtn}
                disabled={removingActivity}
              >
                {removingActivity ? 'Removing...' : 'Remove Activity'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Trip Modal */}
      <ShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        tripId={trip?.id}
        tripTitle={trip?.title}
      />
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
    maxWidth: '1000px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.75rem',
  },
  navHeader: {
    marginBottom: '0.25rem',
  },
  backLink: {
    color: '#00A896',
    textDecoration: 'none',
    fontWeight: 600,
    fontSize: '0.9rem',
  },
  toast: {
    backgroundColor: '#ECFDF5',
    color: '#065F46',
    border: '1px solid #A7F3D0',
    borderRadius: '8px',
    padding: '0.85rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 600,
  },
  loadingBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '4rem',
    textAlign: 'center',
    color: '#6B7280',
  },
  errorBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '4rem 2rem',
    textAlign: 'center',
    color: '#991B1B',
  },
  primaryBtn: {
    display: 'inline-block',
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    fontWeight: 600,
    textDecoration: 'none',
    cursor: 'pointer',
    border: 'none',
  },
  secondaryBtn: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.75rem 1.5rem',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  heroBanner: {
    borderRadius: '20px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    padding: '3rem 2.5rem',
    color: '#FFFFFF',
    boxShadow: '0 10px 30px rgba(15, 44, 89, 0.15)',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'flex-end',
    minHeight: '260px',
  },
  heroContent: {
    maxWidth: '700px',
  },
  heroBadges: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '1rem',
  },
  statusBadge: {
    padding: '0.35rem 0.85rem',
    borderRadius: '6px',
    fontSize: '0.8rem',
    fontWeight: 700,
    letterSpacing: '0.04em',
  },
  durationBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    backdropFilter: 'blur(4px)',
    color: '#FFFFFF',
    padding: '0.35rem 0.85rem',
    borderRadius: '6px',
    fontSize: '0.8rem',
    fontWeight: 600,
  },
  heroTitle: {
    fontSize: '2.4rem',
    fontWeight: 800,
    margin: '0 0 0.5rem 0',
    lineHeight: 1.15,
  },
  heroDates: {
    fontSize: '1rem',
    fontWeight: 500,
    opacity: 0.95,
    marginBottom: '1.5rem',
  },
  heroActions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.85rem',
  },
  shareBtn: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    border: '1px solid rgba(255, 255, 255, 0.4)',
    borderRadius: '8px',
    padding: '0.65rem 1.35rem',
    fontSize: '0.9rem',
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
  },
  budgetBtn: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.65rem 1.35rem',
    fontSize: '0.9rem',
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: '0 2px 10px rgba(0, 168, 150, 0.35)',
  },
  viewSummaryBtn: {
    backgroundColor: '#FFFFFF',
    color: '#0F2C59',
    border: 'none',
    borderRadius: '8px',
    padding: '0.65rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  },
  builderBtn: {
    backgroundColor: '#F86F03',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.65rem 1.35rem',
    fontSize: '0.9rem',
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: '0 2px 10px rgba(248, 111, 3, 0.35)',
  },
  editBtn: {
    backgroundColor: '#FFFFFF',
    color: '#0F2C59',
    border: 'none',
    borderRadius: '8px',
    padding: '0.65rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
  },
  exploreActBtn: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.65rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
  deleteBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.65rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1.25rem',
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    padding: '1.35rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
  },
  statEmoji: {
    fontSize: '1.8rem',
  },
  statValue: {
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#0F2C59',
    lineHeight: 1.2,
  },
  statLabel: {
    fontSize: '0.8rem',
    color: '#6B7280',
    fontWeight: 500,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '2rem',
    boxShadow: '0 4px 15px rgba(15, 44, 89, 0.05)',
  },
  cardTitle: {
    color: '#0F2C59',
    fontSize: '1.25rem',
    fontWeight: 700,
    margin: '0 0 0.85rem 0',
  },
  cardText: {
    color: '#4B5563',
    fontSize: '0.95rem',
    lineHeight: 1.5,
    margin: 0,
  },
  itinerarySection: {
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
    fontSize: '1.4rem',
    fontWeight: 700,
    margin: '0 0 0.25rem 0',
  },
  sectionSubtitle: {
    color: '#6B7280',
    fontSize: '0.9rem',
    margin: 0,
  },
  headerBtnGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flexWrap: 'wrap',
  },
  openBuilderCta: {
    backgroundColor: '#F86F03',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.65rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(248, 111, 3, 0.3)',
  },
  addActivitiesCta: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.65rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
  emptyStopsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '3.5rem 2rem',
    textAlign: 'center',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
  },
  emptyIcon: {
    fontSize: '3rem',
    marginBottom: '1rem',
  },
  emptyTitle: {
    color: '#0F2C59',
    fontSize: '1.3rem',
    fontWeight: 700,
    marginBottom: '0.5rem',
  },
  emptyText: {
    color: '#6B7280',
    fontSize: '0.95rem',
    maxWidth: '450px',
    margin: '0 auto 1.5rem',
  },
  emptyActions: {
    display: 'flex',
    justifyContent: 'center',
    gap: '1rem',
  },
  stopsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  stopCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '1.75rem',
    boxShadow: '0 4px 15px rgba(15, 44, 89, 0.05)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  stopHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottom: '1px solid #F3F4F6',
    paddingBottom: '1rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  stopBadge: {
    display: 'inline-block',
    backgroundColor: '#E0F2FE',
    color: '#0369A1',
    padding: '0.2rem 0.6rem',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: 700,
    marginBottom: '0.35rem',
  },
  stopCityName: {
    color: '#0F2C59',
    fontSize: '1.35rem',
    fontWeight: 800,
    margin: '0 0 0.25rem 0',
  },
  stopMeta: {
    fontSize: '0.85rem',
    color: '#6B7280',
    fontWeight: 500,
  },
  stopAddActBtn: {
    backgroundColor: '#F3F4F6',
    color: '#0F2C59',
    border: '1px solid #D1D5DB',
    borderRadius: '8px',
    padding: '0.5rem 1rem',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  itemsContainer: {
    display: 'flex',
    flexDirection: 'column',
  },
  noItemsNotice: {
    padding: '1.25rem',
    backgroundColor: '#F9FAFB',
    borderRadius: '10px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.9rem',
    color: '#6B7280',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },
  browseLink: {
    color: '#00A896',
    fontWeight: 600,
    textDecoration: 'none',
  },
  itemsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  itemRow: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: '10px',
    padding: '0.85rem 1.25rem',
    gap: '1rem',
    border: '1px solid #E5E7EB',
  },
  itemDayBadge: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    fontWeight: 800,
    fontSize: '0.8rem',
    padding: '0.4rem 0.75rem',
    borderRadius: '6px',
    whiteSpace: 'nowrap',
  },
  itemDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
    flex: 1,
  },
  itemName: {
    fontSize: '1rem',
    fontWeight: 700,
    color: '#0F2C59',
  },
  itemMeta: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: '0.85rem',
    fontSize: '0.8rem',
    color: '#4B5563',
  },
  itemNotes: {
    fontStyle: 'italic',
    color: '#6B7280',
  },
  removeActBtn: {
    backgroundColor: '#FEF2F2',
    color: '#DC2626',
    border: '1px solid #FECACA',
    borderRadius: '6px',
    padding: '0.4rem 0.75rem',
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 44, 89, 0.5)',
    backdropFilter: 'blur(3px)',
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
    maxWidth: '440px',
    padding: '2rem',
    textAlign: 'center',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)',
  },
  modalIcon: {
    fontSize: '2.5rem',
    marginBottom: '0.75rem',
  },
  modalTitle: {
    color: '#0F2C59',
    fontSize: '1.35rem',
    fontWeight: 700,
    marginBottom: '0.5rem',
  },
  modalText: {
    color: '#4B5563',
    fontSize: '0.925rem',
    lineHeight: 1.4,
    marginBottom: '1.5rem',
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    color: '#991B1B',
    border: '1px solid #FCA5A5',
    borderRadius: '8px',
    padding: '0.65rem 1rem',
    fontSize: '0.85rem',
    marginBottom: '1rem',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'center',
    gap: '0.75rem',
  },
  cancelBtn: {
    backgroundColor: '#F3F4F6',
    color: '#4B5563',
    border: 'none',
    borderRadius: '8px',
    padding: '0.7rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  confirmDeleteBtn: {
    backgroundColor: '#DC2626',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.7rem 1.5rem',
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
};
