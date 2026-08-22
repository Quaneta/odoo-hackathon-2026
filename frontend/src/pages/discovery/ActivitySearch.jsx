import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import ActivityCard from '../../components/discovery/ActivityCard';
import AddActivityModal from '../../components/discovery/AddActivityModal';
import activityService from '../../services/activityService';
import cityService from '../../services/cityService';

export default function ActivitySearch() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [activities, setActivities] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [selectedDestination, setSelectedDestination] = useState(searchParams.get('destination') || searchParams.get('city') || 'ALL');
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'ALL');
  const [maxCost, setMaxCost] = useState(searchParams.get('max_cost') || '');
  const [maxDuration, setMaxDuration] = useState(searchParams.get('max_duration') || '');

  // Add Activity Modal state
  const [modalActivity, setModalActivity] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Categories list
  const categories = [
    { label: 'All Categories', value: 'ALL' },
    { label: 'Sightseeing', value: 'SIGHTSEEING' },
    { label: 'Culture & Arts', value: 'CULTURE' },
    { label: 'Food & Dining', value: 'FOOD' },
    { label: 'Adventure & Outdoor', value: 'ADVENTURE' },
    { label: 'Relaxation & Leisure', value: 'RELAXATION' },
  ];

  // Cost presets
  const costOptions = [
    { label: 'Any Cost', value: '' },
    { label: 'Free ($0)', value: '0' },
    { label: 'Under $30', value: '30' },
    { label: 'Under $50', value: '50' },
    { label: 'Under $100', value: '100' },
  ];

  // Duration presets
  const durationOptions = [
    { label: 'Any Duration', value: '' },
    { label: 'Under 1 hour', value: '60' },
    { label: 'Under 2 hours', value: '120' },
    { label: 'Under 3 hours', value: '180' },
  ];

  // Load destinations for the city selector
  useEffect(() => {
    async function loadCities() {
      try {
        const data = await cityService.getDestinations();
        setDestinations(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error fetching destinations:', err);
      }
    }
    loadCities();
  }, []);

  // Sync state with URL search params
  useEffect(() => {
    const destParam = searchParams.get('destination') || searchParams.get('city');
    if (destParam && destParam !== selectedDestination) {
      setSelectedDestination(destParam);
    }
  }, [searchParams]);

  // Fetch activities on filter changes
  useEffect(() => {
    let isMounted = true;

    async function loadActivities() {
      try {
        setLoading(true);
        const params = {};
        if (selectedDestination && selectedDestination !== 'ALL') {
          params.destination = selectedDestination;
        }
        if (searchTerm.trim()) {
          params.search = searchTerm.trim();
        }
        if (selectedCategory && selectedCategory !== 'ALL') {
          params.category = selectedCategory;
        }
        if (maxCost !== '') {
          params.max_cost = maxCost;
        }
        if (maxDuration !== '') {
          params.max_duration = maxDuration;
        }

        const data = await activityService.getActivities(params);
        if (isMounted) {
          setActivities(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('Error fetching activities:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    const timer = setTimeout(() => {
      loadActivities();
    }, 200);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [selectedDestination, searchTerm, selectedCategory, maxCost, maxDuration]);

  const currentTripId = searchParams.get('trip_id') || searchParams.get('trip');
  const currentStopId = searchParams.get('stop_id') || searchParams.get('stop');

  const handleOpenAddModal = (activity) => {
    setModalActivity(activity);
  };

  const handleActivityAdded = (createdItem) => {
    setToastMessage(`✓ Activity successfully added to your itinerary!`);
    setTimeout(() => setToastMessage(''), 3500);
    if (currentTripId) {
      setTimeout(() => {
        navigate(`/itinerary/${currentTripId}`);
      }, 1200);
    }
  };

  const resetAllFilters = () => {
    setSelectedDestination('ALL');
    setSearchTerm('');
    setSelectedCategory('ALL');
    setMaxCost('');
    setMaxDuration('');
    setSearchParams(currentTripId ? { trip_id: currentTripId } : {});
  };

  return (
    <div style={styles.page}>
      <Navbar />

      <main style={styles.main}>
        {/* Context Banner if planning a specific trip */}
        {currentTripId && (
          <div style={styles.tripContextBanner}>
            <span>Planning Trip Activities</span>
            <Link to={`/itinerary/${currentTripId}`} style={styles.backToBuilderLink}>
              ← Back to Itinerary Builder
            </Link>
          </div>
        )}

        {/* Header Section */}
        <section style={styles.headerSection}>
          <div style={styles.headerLeft}>
            <div style={styles.breadcrumb}>
              <Link to="/discover" style={styles.breadLink}>
                Discover
              </Link>{' '}
              / Activities
            </div>
            <span style={styles.badge}>Experiences & Sightseeing</span>
            <h1 style={styles.title}>Activity Discovery 🎯</h1>
            <p style={styles.subtitle}>
              Find food tours, museums, historical landmarks, and outdoor excursions for your chosen destination.
            </p>
          </div>

          <div style={styles.headerCta}>
            {currentTripId ? (
              <Link to={`/itinerary/${currentTripId}`} style={styles.citiesLink}>
                ⚡ Return to Builder
              </Link>
            ) : (
              <Link to="/discover" style={styles.citiesLink}>
                🌍 Browse Cities
              </Link>
            )}
          </div>
        </section>

        {toastMessage && <div style={styles.toast}>{toastMessage}</div>}

        {/* Filter Controls Bar */}
        <section style={styles.filterSection}>
          {/* Row 1: Search Bar & City Selector */}
          <div style={styles.searchRow}>
            <div style={styles.searchBox}>
              <span style={styles.searchIcon}>🔍</span>
              <input
                type="text"
                id="activity-search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search activities by name, landmark, or description..."
                style={styles.searchInput}
              />
              {searchTerm && (
                <button onClick={() => setSearchTerm('')} style={styles.clearBtn}>
                  ✕
                </button>
              )}
            </div>

            <div style={styles.citySelectWrap}>
              <span style={styles.citySelectIcon}>📍</span>
              <select
                id="activity-destination-select"
                value={selectedDestination}
                onChange={(e) => setSelectedDestination(e.target.value)}
                style={styles.citySelect}
              >
                <option value="ALL">All Destinations</option>
                {destinations.map((d) => (
                  <option key={d.id || d.city_code} value={d.city_code || d.name}>
                    {d.name}, {d.country}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Row 2: Category Filter Tabs */}
          <div style={styles.categoryTabs}>
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setSelectedCategory(cat.value)}
                style={{
                  ...styles.categoryTab,
                  ...(selectedCategory === cat.value ? styles.activeCategoryTab : {}),
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Row 3: Sliders & Secondary Filters */}
          <div style={styles.secondaryFiltersRow}>
            <div style={styles.filterPillGroup}>
              <span style={styles.filterLabel}>Max Budget:</span>
              <select
                value={maxCost}
                onChange={(e) => setMaxCost(e.target.value)}
                style={styles.filterSelect}
              >
                {costOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.filterPillGroup}>
              <span style={styles.filterLabel}>Max Duration:</span>
              <select
                value={maxDuration}
                onChange={(e) => setMaxDuration(e.target.value)}
                style={styles.filterSelect}
              >
                {durationOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {(selectedDestination !== 'ALL' ||
              searchTerm ||
              selectedCategory !== 'ALL' ||
              maxCost !== '' ||
              maxDuration !== '') && (
              <button onClick={resetAllFilters} style={styles.resetBtn}>
                Reset All Filters ✕
              </button>
            )}
          </div>
        </section>

        {/* Activities Grid */}
        <section style={styles.gridSection}>
          {loading ? (
            <div style={styles.loadingBox}>
              <p>Discovering exciting activities...</p>
            </div>
          ) : activities.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>🏖️</div>
              <h3 style={styles.emptyTitle}>No activities found</h3>
              <p style={styles.emptyText}>
                No activities match your current search and filter combination. Try selecting another city, category, or adjusting your price limits.
              </p>
              <button onClick={resetAllFilters} style={styles.emptyBtn}>
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div style={styles.resultsCount}>
                Showing <strong>{activities.length}</strong> {activities.length === 1 ? 'activity' : 'activities'}
              </div>
              <div style={styles.activitiesGrid}>
                {activities.map((act) => (
                  <ActivityCard
                    key={act.id}
                    activity={act}
                    onAddActivity={handleOpenAddModal}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      {/* Add Activity Day Selector Modal */}
      {modalActivity && (
        <AddActivityModal
          activity={modalActivity}
          isOpen={!!modalActivity}
          onClose={() => setModalActivity(null)}
          onSuccess={handleActivityAdded}
          preselectedTripId={currentTripId}
          preselectedStopId={currentStopId}
        />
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
  tripContextBanner: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    padding: '0.75rem 1.5rem',
    borderRadius: '12px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontWeight: 600,
    fontSize: '0.9rem',
    boxShadow: '0 3px 10px rgba(15, 44, 89, 0.15)',
  },
  backToBuilderLink: {
    color: '#00A896',
    backgroundColor: '#FFFFFF',
    padding: '0.35rem 0.85rem',
    borderRadius: '6px',
    textDecoration: 'none',
    fontWeight: 700,
    fontSize: '0.85rem',
  },
  main: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem 1.5rem 4rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  headerSection: {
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
  headerLeft: {
    maxWidth: '700px',
  },
  breadcrumb: {
    fontSize: '0.85rem',
    color: '#6B7280',
    marginBottom: '0.5rem',
  },
  breadLink: {
    color: '#00A896',
    textDecoration: 'none',
    fontWeight: 600,
  },
  badge: {
    display: 'inline-block',
    backgroundColor: '#EDE9FE',
    color: '#6D28D9',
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
    margin: '0 0 0.5rem 0',
  },
  subtitle: {
    color: '#4B5563',
    fontSize: '0.95rem',
    lineHeight: 1.4,
    margin: 0,
  },
  headerCta: {
    display: 'flex',
    alignItems: 'center',
  },
  citiesLink: {
    backgroundColor: '#F3F4F6',
    color: '#0F2C59',
    border: '1px solid #D1D5DB',
    padding: '0.65rem 1.25rem',
    borderRadius: '8px',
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
  filterSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  searchRow: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  searchBox: {
    flex: 2,
    minWidth: '280px',
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '0.65rem 1rem',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
    border: '1.5px solid #E5E7EB',
  },
  searchIcon: {
    fontSize: '1.1rem',
    marginRight: '0.75rem',
    color: '#9CA3AF',
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    fontSize: '0.95rem',
    width: '100%',
    color: '#1F2937',
  },
  clearBtn: {
    background: 'none',
    border: 'none',
    color: '#9CA3AF',
    cursor: 'pointer',
    fontSize: '1rem',
  },
  citySelectWrap: {
    flex: 1,
    minWidth: '220px',
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '0.65rem 1rem',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
    border: '1.5px solid #E5E7EB',
  },
  citySelectIcon: {
    fontSize: '1.1rem',
    marginRight: '0.5rem',
  },
  citySelect: {
    border: 'none',
    outline: 'none',
    fontSize: '0.95rem',
    width: '100%',
    color: '#1F2937',
    backgroundColor: 'transparent',
    fontWeight: 600,
    cursor: 'pointer',
  },
  categoryTabs: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },
  categoryTab: {
    backgroundColor: '#FFFFFF',
    color: '#4B5563',
    border: '1px solid #E5E7EB',
    borderRadius: '8px',
    padding: '0.5rem 1rem',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  activeCategoryTab: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    borderColor: '#0F2C59',
  },
  secondaryFiltersRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  filterPillGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: '#FFFFFF',
    padding: '0.4rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid #E5E7EB',
  },
  filterLabel: {
    fontSize: '0.825rem',
    fontWeight: 600,
    color: '#6B7280',
  },
  filterSelect: {
    border: 'none',
    outline: 'none',
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#0F2C59',
    backgroundColor: 'transparent',
    cursor: 'pointer',
  },
  resetBtn: {
    backgroundColor: 'transparent',
    color: '#EF4444',
    border: '1px solid #FECACA',
    borderRadius: '8px',
    padding: '0.4rem 0.85rem',
    fontSize: '0.825rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  gridSection: {
    minHeight: '350px',
  },
  resultsCount: {
    fontSize: '0.9rem',
    color: '#4B5563',
    marginBottom: '1rem',
  },
  loadingBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    padding: '4rem',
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
  activitiesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '1.5rem',
  },
};
