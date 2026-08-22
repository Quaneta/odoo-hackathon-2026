import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import cityService from '../../services/cityService';

export default function CitySearch() {
  const navigate = useNavigate();

  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('ALL');

  const regions = ['ALL', 'Europe', 'Asia', 'North America', 'South America', 'Africa', 'Oceania'];

  useEffect(() => {
    let isMounted = true;

    async function loadDestinations() {
      try {
        setLoading(true);
        const params = {};
        if (searchTerm.trim()) params.search = searchTerm.trim();
        if (selectedRegion !== 'ALL') params.region = selectedRegion;

        const data = await cityService.getDestinations(params);
        if (isMounted) {
          setDestinations(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('Error loading destinations:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    const timer = setTimeout(() => {
      loadDestinations();
    }, 250);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [searchTerm, selectedRegion]);

  const handlePlanTripToCity = (dest) => {
    navigate('/trips/new', { state: { suggestedDestination: dest.name } });
  };

  return (
    <div style={styles.page}>
      <Navbar />

      <main style={styles.main}>
        {/* Header Section */}
        <section style={styles.headerSection}>
          <div>
            <span style={styles.badge}>City & Destination Discovery</span>
            <h1 style={styles.title}>Explore Destinations 🌍</h1>
            <p style={styles.subtitle}>
              Discover vibrant global cities, compare cost indexes, and start building your next travel itinerary.
            </p>
          </div>
        </section>

        {/* Search & Filter Controls */}
        <section style={styles.filterSection}>
          <div style={styles.searchBox}>
            <span style={styles.searchIcon}>🔍</span>
            <input
              type="text"
              id="city-search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by city name, country, or keyword..."
              style={styles.searchInput}
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} style={styles.clearSearchBtn}>
                ✕
              </button>
            )}
          </div>

          <div style={styles.regionTabs}>
            {regions.map((reg) => (
              <button
                key={reg}
                onClick={() => setSelectedRegion(reg)}
                style={{
                  ...styles.regionTab,
                  ...(selectedRegion === reg ? styles.activeRegionTab : {}),
                }}
              >
                {reg === 'ALL' ? 'All Regions' : reg}
              </button>
            ))}
          </div>
        </section>

        {/* Cities Grid */}
        <section style={styles.gridSection}>
          {loading ? (
            <div style={styles.loadingBox}>
              <p>Discovering destinations...</p>
            </div>
          ) : destinations.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>✈️</div>
              <h3 style={styles.emptyTitle}>No matching cities found</h3>
              <p style={styles.emptyText}>
                Try adjusting your search query or region filter to discover available travel destinations.
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedRegion('ALL');
                }}
                style={styles.resetBtn}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div style={styles.citiesGrid}>
              {destinations.map((dest) => (
                <div key={dest.id || dest.city_code} style={styles.cityCard}>
                  <div
                    style={{
                      ...styles.cityImage,
                      backgroundImage: dest.image_url
                        ? `url(${dest.image_url})`
                        : 'linear-gradient(135deg, #0F2C59 0%, #00A896 100%)',
                    }}
                  >
                    <span style={styles.regionTag}>{dest.region || 'World'}</span>
                  </div>

                  <div style={styles.cityBody}>
                    <div style={styles.cityHeader}>
                      <h3 style={styles.cityName}>{dest.name}</h3>
                      <span style={styles.cityCountry}>📍 {dest.country}</span>
                    </div>

                    <div style={styles.metaRow}>
                      <span style={styles.costBadge}>
                        Cost Index: {'💲'.repeat(dest.cost_index || 3)}
                      </span>
                      {dest.city_code && (
                        <span style={styles.codeBadge}>{dest.city_code}</span>
                      )}
                    </div>

                    <div style={styles.cardActions}>
                      <button
                        onClick={() => navigate(`/discover/activities?destination=${dest.city_code || dest.name}`)}
                        style={styles.exploreActivitiesBtn}
                      >
                        🎯 Explore Activities →
                      </button>
                      <button
                        onClick={() => handlePlanTripToCity(dest)}
                        style={styles.planBtn}
                      >
                        + Plan Trip Here
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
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
    gap: '2rem',
  },
  headerSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '2rem 2.5rem',
    boxShadow: '0 4px 20px rgba(15, 44, 89, 0.06)',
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
    margin: '0 0 0.5rem 0',
  },
  subtitle: {
    color: '#4B5563',
    fontSize: '0.95rem',
    lineHeight: 1.4,
    margin: 0,
  },
  filterSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '0.5rem 1rem',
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
  clearSearchBtn: {
    background: 'none',
    border: 'none',
    color: '#9CA3AF',
    cursor: 'pointer',
    fontSize: '1rem',
  },
  regionTabs: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },
  regionTab: {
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
  activeRegionTab: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    borderColor: '#00A896',
  },
  gridSection: {
    minHeight: '350px',
  },
  loadingBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    padding: '3.5rem',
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
  resetBtn: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.75rem 1.5rem',
    fontSize: '0.95rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  citiesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '1.5rem',
  },
  cityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    overflow: 'hidden',
    boxShadow: '0 4px 15px rgba(15, 44, 89, 0.06)',
    display: 'flex',
    flexDirection: 'column',
    border: '1px solid rgba(0, 0, 0, 0.05)',
  },
  cityImage: {
    height: '160px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
    padding: '0.85rem',
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  regionTag: {
    backgroundColor: 'rgba(15, 44, 89, 0.85)',
    color: '#FFFFFF',
    padding: '0.3rem 0.65rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 600,
  },
  cityBody: {
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    flex: 1,
  },
  cityHeader: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
  },
  cityName: {
    color: '#0F2C59',
    fontSize: '1.2rem',
    fontWeight: 700,
    margin: 0,
  },
  cityCountry: {
    color: '#6B7280',
    fontSize: '0.875rem',
    fontWeight: 500,
  },
  metaRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 'auto',
    paddingTop: '0.5rem',
  },
  costBadge: {
    fontSize: '0.8rem',
    color: '#374151',
    fontWeight: 600,
  },
  codeBadge: {
    backgroundColor: '#F3F4F6',
    color: '#4B5563',
    padding: '0.2rem 0.5rem',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: 700,
    fontFamily: 'monospace',
  },
  cardActions: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
    marginTop: '0.25rem',
  },
  exploreActivitiesBtn: {
    backgroundColor: '#F3F4F6',
    color: '#0F2C59',
    border: '1px solid #D1D5DB',
    borderRadius: '8px',
    padding: '0.55rem',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  planBtn: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.55rem',
    fontSize: '0.85rem',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
};
