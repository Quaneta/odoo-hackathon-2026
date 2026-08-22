import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import TripCard from '../../components/trips/TripCard';
import useAuth from '../../hooks/useAuth';
import tripService from '../../services/tripService';
import cityService from '../../services/cityService';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [trips, setTrips] = useState([]);
  const [summary, setSummary] = useState({
    total_trips: 0,
    upcoming_trips: 0,
    active_trips: 0,
    completed_trips: 0,
    total_budget: 0,
  });
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Dynamic greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const displayName = user?.first_name || user?.username || 'Explorer';

  // Fetch Dashboard Data
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        setLoading(true);
        const [tripsData, summaryData, destsData] = await Promise.all([
          tripService.getTrips().catch(() => []),
          tripService.getTripSummary().catch(() => ({
            total_trips: 0,
            upcoming_trips: 0,
            active_trips: 0,
            completed_trips: 0,
            total_budget: 0,
          })),
          cityService.getFeaturedDestinations().catch(() => []),
        ]);

        if (isMounted) {
          setTrips(Array.isArray(tripsData) ? tripsData : []);
          setSummary(summaryData || {});
          setDestinations(Array.isArray(destsData) ? destsData : []);
        }
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Split trips into upcoming vs recent
  const today = new Date().toISOString().split('T')[0];
  const upcomingTrips = trips.filter((t) => (t.start_date >= today || t.status === 'PLANNED') && t.status !== 'COMPLETED');
  const recentTrips = trips.filter((t) => t.start_date < today || t.status === 'COMPLETED' || t.status === 'ACTIVE');

  // Budget calculations
  const totalPlannedBudget = parseFloat(summary.total_budget || 0);
  const totalActualExpenses = trips.reduce((acc, t) => acc + parseFloat(t.total_actual_expenses || 0), 0);
  const remainingBudget = Math.max(0, totalPlannedBudget - totalActualExpenses);

  const handlePlanNewTrip = () => {
    navigate('/trips/new');
  };

  return (
    <div style={styles.page}>
      <Navbar onPlanNewTrip={handlePlanNewTrip} />

      <main style={styles.main}>
        {/* Welcome Header */}
        <section style={styles.welcomeSection}>
          <div style={styles.welcomeContent}>
            <span style={styles.badge}>Traveler Workspace</span>
            <h1 style={styles.welcomeTitle}>
              {getGreeting()}, {displayName} 👋
            </h1>
            <p style={styles.welcomeSubtitle}>
              Ready to plan your next adventure? Organize destinations, activities, and budgets seamlessly.
            </p>
          </div>

          <button
            id="dashboard-plan-trip-cta"
            onClick={handlePlanNewTrip}
            style={styles.primaryCta}
          >
            + Plan New Trip
          </button>
        </section>

        {/* Budget Summary Widget */}
        <section style={styles.metricsGrid}>
          <div style={styles.metricCard}>
            <div style={styles.metricIconWrap('#0F2C59')}>
              <span style={styles.metricEmoji}>💰</span>
            </div>
            <div>
              <div style={styles.metricValue}>
                ${totalPlannedBudget.toLocaleString(undefined, { minimumFractionDigits: 0 })}
              </div>
              <div style={styles.metricLabel}>Total Planned Budget</div>
            </div>
          </div>

          <div style={styles.metricCard}>
            <div style={styles.metricIconWrap('#00A896')}>
              <span style={styles.metricEmoji}>💳</span>
            </div>
            <div>
              <div style={styles.metricValue}>
                ${totalActualExpenses.toLocaleString(undefined, { minimumFractionDigits: 0 })}
              </div>
              <div style={styles.metricLabel}>Spent / Estimated</div>
            </div>
          </div>

          <div style={styles.metricCard}>
            <div style={styles.metricIconWrap('#F86F03')}>
              <span style={styles.metricEmoji}>✨</span>
            </div>
            <div>
              <div style={styles.metricValue}>
                ${remainingBudget.toLocaleString(undefined, { minimumFractionDigits: 0 })}
              </div>
              <div style={styles.metricLabel}>Remaining Balance</div>
            </div>
          </div>
        </section>

        {/* Upcoming Trips Section */}
        <section style={styles.section}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>Upcoming Trips</h2>
              <p style={styles.sectionSubtitle}>Your next scheduled adventures and itineraries.</p>
            </div>
          </div>

          {loading ? (
            <div style={styles.loadingBox}>
              <p>Loading your trips...</p>
            </div>
          ) : upcomingTrips.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>🏖️</div>
              <h3 style={styles.emptyTitle}>No upcoming trips planned yet</h3>
              <p style={styles.emptyText}>
                Ready for your next adventure? Start by creating your itinerary today.
              </p>
              <button
                id="empty-plan-first-trip-btn"
                onClick={handlePlanNewTrip}
                style={styles.emptyBtn}
              >
                Plan Your First Trip
              </button>
            </div>
          ) : (
            <div style={styles.tripsGrid}>
              {upcomingTrips.map((trip) => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
          )}
        </section>

        {/* Recent Trips Section (if any exist) */}
        {recentTrips.length > 0 && (
          <section style={styles.section}>
            <div style={styles.sectionHeader}>
              <div>
                <h2 style={styles.sectionTitle}>Recent Trips</h2>
                <p style={styles.sectionSubtitle}>Past and active journeys in your travel log.</p>
              </div>
            </div>

            <div style={styles.tripsGrid}>
              {recentTrips.map((trip) => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
          </section>
        )}

        {/* Recommended Destinations Section */}
        <section style={styles.section}>
          <div style={styles.sectionHeader}>
            <div>
              <h2 style={styles.sectionTitle}>Recommended Destinations</h2>
              <p style={styles.sectionSubtitle}>Popular cities curated for culture, sightseeing, and dining.</p>
            </div>
          </div>

          <div style={styles.destinationsGrid}>
            {destinations.map((dest) => (
              <div key={dest.id || dest.city_code} style={styles.destCard}>
                <div
                  style={{
                    ...styles.destImage,
                    backgroundImage: dest.image_url
                      ? `url(${dest.image_url})`
                      : 'linear-gradient(135deg, #0F2C59 0%, #00A896 100%)',
                  }}
                >
                  <span style={styles.regionTag}>{dest.region || 'World'}</span>
                </div>
                <div style={styles.destBody}>
                  <div style={styles.destHeader}>
                    <h4 style={styles.destName}>{dest.name}</h4>
                    <span style={styles.destCountry}>{dest.country}</span>
                  </div>
                  <div style={styles.destFooter}>
                    <span style={styles.costBadge}>
                      {'💲'.repeat(dest.cost_index || 3)} Cost
                    </span>
                    <button
                      onClick={handlePlanNewTrip}
                      style={styles.exploreBtn}
                    >
                      Explore →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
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
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem 1.5rem 4rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '2.5rem',
  },
  welcomeSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '2rem 2.5rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 4px 20px rgba(15, 44, 89, 0.06)',
    flexWrap: 'wrap',
    gap: '1.5rem',
  },
  welcomeContent: {
    maxWidth: '650px',
  },
  badge: {
    display: 'inline-block',
    backgroundColor: '#E0F2FE',
    color: '#0369A1',
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: 600,
    marginBottom: '0.75rem',
  },
  welcomeTitle: {
    color: '#0F2C59',
    fontSize: '1.85rem',
    fontWeight: 800,
    margin: '0 0 0.5rem 0',
  },
  welcomeSubtitle: {
    color: '#4B5563',
    fontSize: '1rem',
    lineHeight: 1.5,
    margin: 0,
  },
  primaryCta: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '10px',
    padding: '0.85rem 1.75rem',
    fontSize: '1rem',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(15, 44, 89, 0.2)',
    transition: 'all 0.2s',
  },
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '1.25rem',
  },
  metricCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    padding: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
  },
  metricIconWrap: (color) => ({
    width: '52px',
    height: '52px',
    borderRadius: '12px',
    backgroundColor: color,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }),
  metricEmoji: {
    fontSize: '1.5rem',
  },
  metricValue: {
    fontSize: '1.6rem',
    fontWeight: 800,
    color: '#0F2C59',
    lineHeight: 1.1,
  },
  metricLabel: {
    fontSize: '0.85rem',
    color: '#6B7280',
    fontWeight: 500,
    marginTop: '0.25rem',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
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
  loadingBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    padding: '3rem',
    textAlign: 'center',
    color: '#6B7280',
  },
  emptyState: {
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
  emptyBtn: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.75rem 1.5rem',
    fontSize: '0.95rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  tripsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '1.5rem',
  },
  destinationsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '1.25rem',
  },
  destCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
    display: 'flex',
    flexDirection: 'column',
  },
  destImage: {
    height: '140px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
    padding: '0.65rem',
  },
  regionTag: {
    backgroundColor: 'rgba(15, 44, 89, 0.85)',
    color: '#FFFFFF',
    padding: '0.2rem 0.5rem',
    borderRadius: '4px',
    fontSize: '0.7rem',
    fontWeight: 600,
  },
  destBody: {
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  destHeader: {
    display: 'flex',
    flexDirection: 'column',
  },
  destName: {
    color: '#0F2C59',
    fontSize: '1.05rem',
    fontWeight: 700,
    margin: 0,
  },
  destCountry: {
    color: '#6B7280',
    fontSize: '0.825rem',
  },
  destFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  costBadge: {
    fontSize: '0.75rem',
    color: '#4B5563',
    fontWeight: 500,
  },
  exploreBtn: {
    backgroundColor: '#F86F03',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '6px',
    padding: '0.35rem 0.75rem',
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
};
