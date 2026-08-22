import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import CityStop from '../../components/itinerary/CityStop';
import ItineraryTimeline from '../../components/itinerary/ItineraryTimeline';
import shareService from '../../services/shareService';
import useAuth from '../../hooks/useAuth';

export default function PublicItinerary() {
  const params = useParams();
  const shareToken = params.shareToken || params.public_id || params.id;
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeView, setActiveView] = useState('list'); // 'list' | 'timeline'
  const [copying, setCopying] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  useEffect(() => {
    async function fetchPublicTrip() {
      if (!shareToken) return;
      try {
        setLoading(true);
        setError('');
        const data = await shareService.getPublicTrip(shareToken);
        setItinerary(data);
      } catch (err) {
        console.error('Error loading public itinerary:', err);
        setError('Trip not found or no longer available.');
      } finally {
        setLoading(false);
      }
    }

    fetchPublicTrip();
  }, [shareToken]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    showToast('✓ Public link copied to clipboard!');
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyTripToAccount = async () => {
    if (!isAuthenticated) {
      // Prompt unauthenticated viewer to log in
      if (window.confirm('Please sign in or create an account to copy this trip to your personal workspace. Go to login?')) {
        navigate('/login');
      }
      return;
    }

    setCopying(true);
    try {
      const res = await shareService.copySharedTrip(shareToken);
      showToast('✓ Trip copied to your account!');
      if (res.new_trip_id) {
        setTimeout(() => navigate(`/trips/${res.new_trip_id}`), 1000);
      }
    } catch (err) {
      console.error('Error copying trip:', err);
      alert('Failed to copy trip to your account. Please try again.');
    } finally {
      setCopying(false);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'TBD';
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return dateStr;
    }
  };

  const stops = itinerary?.stops || [];
  const totalDays = itinerary?.total_duration_days || 1;
  const totalActivities = itinerary?.total_activities || 0;
  const estimatedCost = Number(itinerary?.estimated_cost || 0);

  return (
    <div style={styles.page} className="public-itinerary-page">
      <Navbar />

      <main style={styles.main}>
        <div style={styles.container}>
          {toastMessage && <div style={styles.toast} id="public-toast">{toastMessage}</div>}

          {loading ? (
            <div style={styles.loadingCard}>
              <div style={styles.spinner}>🌍</div>
              <p>Loading shared travel itinerary...</p>
            </div>
          ) : error ? (
            <div style={styles.errorCard} id="public-error-card">
              <div style={styles.errorIcon}>🔒</div>
              <h3 style={styles.errorTitle}>Trip Unavailable</h3>
              <p style={styles.errorText}>{error}</p>
              <Link to="/discover" style={styles.primaryBtn}>
                🌍 Discover Destinations
              </Link>
            </div>
          ) : itinerary ? (
            <div style={styles.contentWrapper}>
              {/* Top Action & View Switcher Bar */}
              <div style={styles.topControlRow} className="no-print">
                <div style={styles.viewToggleGroup}>
                  <button
                    type="button"
                    onClick={() => setActiveView('list')}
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
                    onClick={() => setActiveView('timeline')}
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
                    onClick={handleCopyLink}
                    style={styles.copyLinkBtn}
                    id="public-copy-link-btn"
                  >
                    {copiedLink ? '✓ Copied!' : '📋 Copy Link'}
                  </button>

                  <button
                    type="button"
                    onClick={handleCopyTripToAccount}
                    style={styles.copyTripBtn}
                    disabled={copying}
                    id="copy-trip-to-account-btn"
                  >
                    {copying ? 'Copying...' : '⚡ Copy Trip to My Account'}
                  </button>
                </div>
              </div>

              {/* Main Itinerary Header Banner */}
              <div
                style={{
                  ...styles.bannerCard,
                  backgroundImage: itinerary.cover_image_url
                    ? `linear-gradient(to bottom, rgba(15,44,89,0.7), rgba(15,44,89,0.92)), url(${itinerary.cover_image_url})`
                    : undefined,
                }}
              >
                <div style={styles.bannerHeader}>
                  <div style={styles.badgeRow}>
                    <span style={styles.publicBadge}>SHARED PUBLIC ITINERARY</span>
                    <span style={styles.authorBadge}>
                      👤 Curated by {itinerary.author_name}
                    </span>
                    <span style={styles.daysBadge}>
                      📅 {totalDays} {totalDays === 1 ? 'Day' : 'Days'}
                    </span>
                  </div>

                  <h1 style={styles.tripTitle} id="public-trip-title">{itinerary.title}</h1>

                  {itinerary.start_date && itinerary.end_date && (
                    <div style={styles.dateRow}>
                      🗓️ Travel Window: {formatDate(itinerary.start_date)} — {formatDate(itinerary.end_date)}
                    </div>
                  )}

                  {itinerary.description && (
                    <p style={styles.tripDescription}>{itinerary.description}</p>
                  )}
                </div>

                {/* City Sequence Route Roadmap */}
                {stops.length > 0 && (
                  <div style={styles.routeContainer}>
                    <div style={styles.routeLabel}>DESTINATION ROUTE</div>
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

                {/* Metrics Bar */}
                <div style={styles.metricsBar}>
                  <div style={styles.metricItem}>
                    <span style={styles.metricLabel}>Total Cities</span>
                    <span style={styles.metricValue}>{stops.length} Cities</span>
                  </div>
                  <div style={styles.metricDivider}></div>
                  <div style={styles.metricItem}>
                    <span style={styles.metricLabel}>Scheduled Activities</span>
                    <span style={styles.metricValue}>{totalActivities} Items</span>
                  </div>
                  {estimatedCost > 0 && (
                    <>
                      <div style={styles.metricDivider}></div>
                      <div style={styles.metricItem}>
                        <span style={styles.metricLabel}>Estimated Activity Cost</span>
                        <span style={styles.metricValue}>${estimatedCost.toFixed(2)}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* View Layout Switcher (Read-Only) */}
              {stops.length === 0 ? (
                <div style={styles.emptyCard}>
                  <div style={styles.emptyIcon}>🗺️</div>
                  <h3 style={styles.emptyTitle}>No scheduled stops</h3>
                  <p style={styles.emptyText}>
                    This shared journey does not contain scheduled stops yet.
                  </p>
                </div>
              ) : activeView === 'list' ? (
                <div style={styles.listViewContainer}>
                  {stops.map((stop) => (
                    <CityStop
                      key={stop.id}
                      stop={stop}
                      isCollapsible={false}
                      isReadOnly={true}
                    />
                  ))}
                </div>
              ) : (
                <div style={styles.timelineViewContainer}>
                  <ItineraryTimeline stops={stops} isReadOnly={true} />
                </div>
              )}
            </div>
          ) : null}
        </div>
      </main>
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
    maxWidth: '1050px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  toast: {
    backgroundColor: '#ECFDF5',
    color: '#065F46',
    border: '1px solid #A7F3D0',
    borderRadius: '8px',
    padding: '0.85rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 600,
    boxShadow: '0 4px 12px rgba(6, 95, 70, 0.1)',
  },
  loadingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '4rem',
    textAlign: 'center',
    color: '#6B7280',
  },
  spinner: {
    fontSize: '2.5rem',
    marginBottom: '0.75rem',
  },
  errorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '4rem 2rem',
    textAlign: 'center',
    boxShadow: '0 4px 15px rgba(15, 44, 89, 0.05)',
  },
  errorIcon: {
    fontSize: '3rem',
    marginBottom: '0.5rem',
  },
  errorTitle: {
    fontSize: '1.4rem',
    fontWeight: 800,
    color: '#0F2C59',
    margin: '0 0 0.35rem 0',
  },
  errorText: {
    fontSize: '0.95rem',
    color: '#6B7280',
    maxWidth: '450px',
    margin: '0 auto 1.5rem',
  },
  primaryBtn: {
    display: 'inline-block',
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    padding: '0.75rem 1.5rem',
    borderRadius: '8px',
    fontWeight: 700,
    textDecoration: 'none',
  },
  contentWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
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
  copyLinkBtn: {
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
  copyTripBtn: {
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
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    color: '#FFFFFF',
    borderRadius: '16px',
    padding: '2rem 2.25rem',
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
  publicBadge: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    fontSize: '0.72rem',
    fontWeight: 800,
    letterSpacing: '0.05em',
    padding: '0.2rem 0.6rem',
    borderRadius: '6px',
  },
  authorBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    color: '#FFFFFF',
    fontSize: '0.75rem',
    fontWeight: 600,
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
    margin: '0.25rem 0 0 0',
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
  listViewContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  timelineViewContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '1.5rem',
    boxShadow: '0 4px 15px rgba(15, 44, 89, 0.05)',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '3rem 2rem',
    textAlign: 'center',
    color: '#6B7280',
  },
  emptyIcon: {
    fontSize: '2.5rem',
    marginBottom: '0.5rem',
  },
  emptyTitle: {
    fontSize: '1.15rem',
    fontWeight: 700,
    color: '#0F2C59',
    marginBottom: '0.25rem',
  },
  emptyText: {
    fontSize: '0.9rem',
    color: '#6B7280',
    margin: 0,
  },
};
