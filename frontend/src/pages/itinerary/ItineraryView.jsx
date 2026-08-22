import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import ItinerarySummary from '../../components/itinerary/ItinerarySummary';
import CityStop from '../../components/itinerary/CityStop';
import ItineraryTimeline from '../../components/itinerary/ItineraryTimeline';
import itineraryService from '../../services/itineraryService';

export default function ItineraryView() {
  const params = useParams();
  const tripId = params.tripId || params.id;

  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeView, setActiveView] = useState('list'); // 'list' | 'timeline'

  useEffect(() => {
    async function fetchItinerary() {
      if (!tripId) return;
      try {
        setLoading(true);
        setError('');
        const data = await itineraryService.getTripItinerary(tripId);
        setItinerary(data);
      } catch (err) {
        console.error('Error loading itinerary view:', err);
        setError(
          err.response?.data?.detail ||
            'Could not load itinerary summary. It may not exist or you do not have permission.'
        );
      } finally {
        setLoading(false);
      }
    }

    fetchItinerary();
  }, [tripId]);

  const stops = itinerary?.stops || [];

  return (
    <div style={styles.page} className="itinerary-view-page">
      {/* Navbar - Automatically hidden during print via CSS */}
      <div className="no-print">
        <Navbar />
      </div>

      <main style={styles.main}>
        <div style={styles.container}>
          {/* Breadcrumb - Hidden in print */}
          <div style={styles.navRow} className="no-print">
            <Link to={`/trips/${tripId}`} style={styles.backLink}>
              ← Back to Trip Overview
            </Link>
          </div>

          {loading ? (
            <div style={styles.loadingCard}>
              <div style={styles.spinner}>⏳</div>
              <p>Loading your itinerary summary...</p>
            </div>
          ) : error ? (
            <div style={styles.errorCard}>
              <h3>Unable to View Itinerary</h3>
              <p>{error}</p>
              <Link to="/trips" style={styles.primaryBtn}>
                ← Back to My Trips
              </Link>
            </div>
          ) : itinerary ? (
            <div style={styles.contentWrapper}>
              {/* Top Overview & View Switcher */}
              <ItinerarySummary
                itinerary={itinerary}
                activeView={activeView}
                onViewChange={setActiveView}
              />

              {/* View Layout Switcher */}
              {stops.length === 0 ? (
                <div style={styles.emptyCard}>
                  <div style={styles.emptyIcon}>🗺️</div>
                  <h3 style={styles.emptyTitle}>No city stops scheduled yet</h3>
                  <p style={styles.emptyText}>
                    This trip doesn't have any destinations or activities scheduled yet.
                  </p>
                  <Link
                    to={`/itinerary/${tripId}`}
                    style={styles.builderBtn}
                    className="no-print"
                  >
                    ⚡ Open Itinerary Builder
                  </Link>
                </div>
              ) : activeView === 'list' ? (
                <div style={styles.listViewContainer}>
                  {stops.map((stop) => (
                    <CityStop key={stop.id} stop={stop} isCollapsible={false} />
                  ))}
                </div>
              ) : (
                <div style={styles.timelineViewContainer}>
                  <ItineraryTimeline stops={stops} />
                </div>
              )}
            </div>
          ) : null}
        </div>
      </main>

      {/* Global Print Stylesheet */}
      <style>{`
        @media print {
          body, html {
            background-color: #FFFFFF !important;
            color: #000000 !important;
            font-size: 12pt !important;
          }
          .no-print, nav, header, button, .navbar {
            display: none !important;
          }
          .itinerary-view-page {
            background-color: #FFFFFF !important;
            padding: 0 !important;
            min-height: auto !important;
          }
          main {
            padding: 0 !important;
          }
          div {
            box-shadow: none !important;
          }
          @page {
            margin: 1.5cm;
          }
        }
      `}</style>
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
    padding: '2rem 1.5rem 5rem',
  },
  container: {
    maxWidth: '1000px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  navRow: {
    marginBottom: '0.25rem',
  },
  backLink: {
    color: '#00A896',
    textDecoration: 'none',
    fontWeight: 700,
    fontSize: '0.9rem',
  },
  loadingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '4rem 2rem',
    textAlign: 'center',
    color: '#6B7280',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.04)',
  },
  spinner: {
    fontSize: '2.5rem',
    marginBottom: '1rem',
  },
  errorCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '4rem 2rem',
    textAlign: 'center',
    color: '#991B1B',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.04)',
  },
  primaryBtn: {
    display: 'inline-block',
    marginTop: '1rem',
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    padding: '0.65rem 1.25rem',
    borderRadius: '8px',
    fontWeight: 700,
    textDecoration: 'none',
  },
  contentWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  listViewContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  timelineViewContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: '18px',
    padding: '2rem',
    boxShadow: '0 4px 20px rgba(15, 44, 89, 0.05)',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '3.5rem 2rem',
    textAlign: 'center',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
    border: '2px dashed #CBD5E1',
  },
  emptyIcon: {
    fontSize: '3rem',
    marginBottom: '0.75rem',
  },
  emptyTitle: {
    color: '#0F2C59',
    fontSize: '1.25rem',
    fontWeight: 700,
    marginBottom: '0.5rem',
  },
  emptyText: {
    color: '#64748B',
    fontSize: '0.92rem',
    maxWidth: '400px',
    margin: '0 auto 1.5rem',
  },
  builderBtn: {
    display: 'inline-block',
    backgroundColor: '#F86F03',
    color: '#FFFFFF',
    padding: '0.65rem 1.5rem',
    borderRadius: '8px',
    fontWeight: 800,
    textDecoration: 'none',
    boxShadow: '0 2px 10px rgba(248, 111, 3, 0.3)',
  },
};
