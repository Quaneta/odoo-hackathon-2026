import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import cityService from '../../services/cityService';

export default function LandingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [destinations, setDestinations] = useState([]);
  const [loadingDests, setLoadingDests] = useState(true);

  // Quick planner widget state
  const [quickDest, setQuickDest] = useState('');
  const [quickDays, setQuickDays] = useState('5');
  const [quickStyle, setQuickStyle] = useState('BALANCED');

  // Interactive Demo Tab State
  const [activeDemoTab, setActiveDemoTab] = useState('itinerary'); // 'itinerary' | 'timeline' | 'budget'

  // FAQ Accordion Open State
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    async function loadFeatured() {
      try {
        setLoadingDests(true);
        const data = await cityService.getDestinations({ limit: 6 });
        const list = Array.isArray(data) ? data.slice(0, 6) : [];
        setDestinations(list);
      } catch (err) {
        console.error('Error loading landing destinations:', err);
      } finally {
        setLoadingDests(false);
      }
    }
    loadFeatured();
  }, []);

  const handleStartPlanning = (e) => {
    e?.preventDefault();
    if (isAuthenticated) {
      navigate('/trips/new', {
        state: {
          suggestedDestination: quickDest.trim() || undefined,
        },
      });
    } else {
      navigate('/signup', {
        state: {
          suggestedDestination: quickDest.trim() || undefined,
        },
      });
    }
  };

  const handleDestinationClick = (dest) => {
    if (isAuthenticated) {
      navigate('/trips/new', { state: { suggestedDestination: dest.name } });
    } else {
      navigate('/signup', { state: { suggestedDestination: dest.name } });
    }
  };

  // Sample static destination fallbacks for visual showcase
  const sampleDestinations = [
    {
      name: 'Udaipur',
      country: 'India',
      tag: 'City of Lakes',
      image: 'https://images.unsplash.com/photo-1595846519845-68e298c2edd8?auto=format&fit=crop&w=600&q=80',
      cost: '💲💲',
      category: 'Culture & Heritage',
    },
    {
      name: 'Kyoto',
      country: 'Japan',
      tag: 'Ancient Shrines & Bamboo',
      image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80',
      cost: '💲💲💲',
      category: 'Tradition & Zen',
    },
    {
      name: 'Paris',
      country: 'France',
      tag: 'Art, Cafés & Lights',
      image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80',
      cost: '💲💲💲💲',
      category: 'Romantic & Gastronomy',
    },
    {
      name: 'Rome',
      country: 'Italy',
      tag: 'Colosseum & Gelato',
      image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=600&q=80',
      cost: '💲💲💲',
      category: 'History & Architecture',
    },
    {
      name: 'Bali',
      country: 'Indonesia',
      tag: 'Tropical Beaches & Temples',
      image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80',
      cost: '💲💲',
      category: 'Relaxation & Nature',
    },
    {
      name: 'New York',
      country: 'USA',
      tag: 'Broadway & Skyline',
      image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=600&q=80',
      cost: '💲💲💲💲',
      category: 'Urban Explorer',
    },
  ];

  const displayDestinations =
    destinations.length > 0
      ? destinations.map((d, i) => ({
          name: d.name,
          country: d.country,
          tag: d.region || 'World Heritage',
          image: d.image_url || sampleDestinations[i % sampleDestinations.length].image,
          cost: '💲'.repeat(d.cost_index || 3),
          category: d.city_code || 'Featured',
        }))
      : sampleDestinations;

  const faqs = [
    {
      q: 'How does GlobeTrotter calculate sequential multi-city dates?',
      a: 'GlobeTrotter features an intelligent route engine. When you specify a trip start date and add stops with stay durations (e.g., 3 days in Paris, 2 days in Rome), it automatically calculates exact arrival, stay, and departure dates without manual calendar math.',
    },
    {
      q: 'Can I export my itinerary directly into Google Calendar or Apple Calendar?',
      a: 'Yes! Our visual calendar module features standard iCalendar (.ics) export. In one click, you can sync all your scheduled city stays, morning museum tours, and evening dinner reservations with your favorite calendar app.',
    },
    {
      q: 'How does the automatic budget updater work?',
      a: 'Every time you schedule an activity (or customize duration and entry costs), GlobeTrotter automatically updates your total activity expenses, category breakdown, and remaining target budget in real-time.',
    },
    {
      q: 'Can my travel companions view our itinerary without logging in?',
      a: 'Absolutely. GlobeTrotter creates read-only public sharing links for your trips. Friends, family, or travel partners can view day-by-day activities, timings, and timeline summaries on any device without creating an account.',
    },
    {
      q: 'Is GlobeTrotter completely free to use?',
      a: 'Yes! GlobeTrotter is 100% free with unlimited trips, multi-city itineraries, curated destination discovery, budget analytics, and calendar exports.',
    },
  ];

  return (
    <div style={styles.landingPage}>
      {/* 1. TOP FLOATING / STICKY NAVBAR */}
      <header style={styles.navbar}>
        <div style={styles.navContainer}>
          <Link to="/" style={styles.navBrand}>
            <span style={styles.brandIcon}>✈️</span>
            <span style={styles.brandText}>GlobeTrotter</span>
          </Link>

          <nav style={styles.navMenu}>
            <a href="#features" style={styles.navLink}>Features</a>
            <a href="#destinations" style={styles.navLink}>Destinations</a>
            <a href="#how-it-works" style={styles.navLink}>How It Works</a>
            <a href="#faq" style={styles.navLink}>FAQs</a>
          </nav>

          <div style={styles.navActions}>
            {isAuthenticated ? (
              <button
                onClick={() => navigate('/dashboard')}
                style={styles.navPrimaryBtn}
                id="landing-dashboard-btn"
              >
                Go to Dashboard →
              </button>
            ) : (
              <>
                <Link to="/login" style={styles.navLoginLink} id="landing-login-btn">
                  Sign In
                </Link>
                <Link to="/signup" style={styles.navPrimaryBtn} id="landing-signup-btn">
                  Get Started Free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section style={styles.heroSection}>
        <div style={styles.heroGlowBlobTop} />
        <div style={styles.heroGlowBlobRight} />

        <div style={styles.heroContainer}>
          <div style={styles.heroContent}>
            <div style={styles.heroBadge}>
              <span style={styles.badgePulse}>●</span>
              <span>The Complete Intelligent Travel Workspace</span>
            </div>

            <h1 style={styles.heroHeading}>
              Craft Your Dream Journey, <br />
              <span style={styles.gradientText}>Effortlessly.</span>
            </h1>

            <p style={styles.heroSubtitle}>
              Transform scattered notes into one seamless itinerary. Multi-city routes,
              smart day-by-day activity scheduling, instant budget analytics, and calendar sync.
            </p>

            {/* Quick Trip Starter Search Bar */}
            <form onSubmit={handleStartPlanning} style={styles.quickSearchCard}>
              <div style={styles.quickInputGroup}>
                <span style={styles.quickIcon}>📍</span>
                <div style={styles.quickInputWrap}>
                  <label style={styles.quickLabel}>DESTINATION</label>
                  <input
                    type="text"
                    value={quickDest}
                    onChange={(e) => setQuickDest(e.target.value)}
                    placeholder="e.g. Kyoto, Paris, Udaipur..."
                    style={styles.quickInput}
                    id="quick-destination-input"
                  />
                </div>
              </div>

              <div style={styles.quickDivider} />

              <div style={styles.quickInputGroup}>
                <span style={styles.quickIcon}>⏱️</span>
                <div style={styles.quickInputWrap}>
                  <label style={styles.quickLabel}>DURATION</label>
                  <select
                    value={quickDays}
                    onChange={(e) => setQuickDays(e.target.value)}
                    style={styles.quickSelect}
                  >
                    <option value="3">3 Days (Weekend)</option>
                    <option value="5">5 Days (Express)</option>
                    <option value="7">7 Days (Week)</option>
                    <option value="10">10 Days (Grand Tour)</option>
                    <option value="14">14 Days (Explorer)</option>
                  </select>
                </div>
              </div>

              <div style={styles.quickDivider} />

              <div style={styles.quickInputGroup}>
                <span style={styles.quickIcon}>✨</span>
                <div style={styles.quickInputWrap}>
                  <label style={styles.quickLabel}>STYLE</label>
                  <select
                    value={quickStyle}
                    onChange={(e) => setQuickStyle(e.target.value)}
                    style={styles.quickSelect}
                  >
                    <option value="BALANCED">Balanced Explorer</option>
                    <option value="CULTURE">Heritage & Culture</option>
                    <option value="FOODIE">Gastronomy & Dining</option>
                    <option value="ADVENTURE">Nature & Outdoor</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                style={styles.quickSearchBtn}
                id="quick-start-planning-btn"
              >
                Plan Trip ✈️
              </button>
            </form>

            <div style={styles.heroTrustRow}>
              <div style={styles.trustItem}>✓ No credit card required</div>
              <div style={styles.trustItem}>✓ 1-Click Calendar Sync (.ics)</div>
              <div style={styles.trustItem}>✓ Real-Time Budget Tracking</div>
            </div>
          </div>

          {/* Hero Visual Card: Live Interactive Itinerary Mockup */}
          <div style={styles.heroVisualWrap}>
            <div style={styles.mockupGlassCard}>
              <div style={styles.mockupHeader}>
                <div>
                  <span style={styles.mockupTag}>LIVE ITINERARY DEMO</span>
                  <h3 style={styles.mockupTitle}>Rajasthan Heritage Odyssey 🏰</h3>
                  <p style={styles.mockupMeta}>🗓️ 7 Days • 3 Cities • $1,250 Budget</p>
                </div>
                <span style={styles.mockupBadgeLive}>🟢 Interactive</span>
              </div>

              {/* Demo Mode Toggle Tabs */}
              <div style={styles.mockupTabs}>
                <button
                  type="button"
                  onClick={() => setActiveDemoTab('itinerary')}
                  style={{
                    ...styles.mockupTabBtn,
                    ...(activeDemoTab === 'itinerary' ? styles.mockupTabActive : {}),
                  }}
                >
                  ⚡ Itinerary
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDemoTab('timeline')}
                  style={{
                    ...styles.mockupTabBtn,
                    ...(activeDemoTab === 'timeline' ? styles.mockupTabActive : {}),
                  }}
                >
                  📊 Timeline
                </button>
                <button
                  type="button"
                  onClick={() => setActiveDemoTab('budget')}
                  style={{
                    ...styles.mockupTabBtn,
                    ...(activeDemoTab === 'budget' ? styles.mockupTabActive : {}),
                  }}
                >
                  💰 Budget
                </button>
              </div>

              {/* Tab 1: Itinerary Preview */}
              {activeDemoTab === 'itinerary' && (
                <div style={styles.mockupBody}>
                  <div style={styles.mockupCityItem('#00A896')}>
                    <div style={styles.cityItemHeader}>
                      <span style={styles.cityPin}>📍 Stop 1: Udaipur (2 Days)</span>
                      <span style={styles.cityDates}>Aug 25 - Aug 27</span>
                    </div>
                    <div style={styles.activityRow}>
                      <span style={styles.actTime}>09:30 AM</span>
                      <span style={styles.actTitle}>Lake Pichola Morning Boat Cruise</span>
                      <span style={styles.actCost}>$35</span>
                    </div>
                    <div style={styles.activityRow}>
                      <span style={styles.actTime}>02:00 PM</span>
                      <span style={styles.actTitle}>City Palace Royal Museum Tour</span>
                      <span style={styles.actCost}>$20</span>
                    </div>
                  </div>

                  <div style={styles.mockupCityItem('#F86F03')}>
                    <div style={styles.cityItemHeader}>
                      <span style={styles.cityPin}>📍 Stop 2: Jodhpur (2 Days)</span>
                      <span style={styles.cityDates}>Aug 27 - Aug 29</span>
                    </div>
                    <div style={styles.activityRow}>
                      <span style={styles.actTime}>10:00 AM</span>
                      <span style={styles.actTitle}>Mehrangarh Fort Guided Walk</span>
                      <span style={styles.actCost}>$18</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 2: Timeline Preview */}
              {activeDemoTab === 'timeline' && (
                <div style={styles.mockupBody}>
                  <div style={styles.ganttContainer}>
                    <div style={{ ...styles.ganttBar, flex: 2, backgroundColor: '#00A896' }}>
                      <span>Udaipur (2d)</span>
                    </div>
                    <div style={{ ...styles.ganttBar, flex: 2, backgroundColor: '#F86F03' }}>
                      <span>Jodhpur (2d)</span>
                    </div>
                    <div style={{ ...styles.ganttBar, flex: 3, backgroundColor: '#0F2C59' }}>
                      <span>Jaipur (3d)</span>
                    </div>
                  </div>
                  <div style={styles.timelineHint}>
                    ⚡ Automatic sequential date computation across 7 days
                  </div>
                </div>
              )}

              {/* Tab 3: Budget Preview */}
              {activeDemoTab === 'budget' && (
                <div style={styles.mockupBody}>
                  <div style={styles.budgetMetricsRow}>
                    <div style={styles.budgetMetricCol}>
                      <span style={styles.metricTinyLabel}>Planned Target</span>
                      <span style={styles.metricValLarge}>$1,250</span>
                    </div>
                    <div style={styles.budgetMetricCol}>
                      <span style={styles.metricTinyLabel}>Scheduled Cost</span>
                      <span style={{ ...styles.metricValLarge, color: '#00A896' }}>$485</span>
                    </div>
                    <div style={styles.budgetMetricCol}>
                      <span style={styles.metricTinyLabel}>Remaining</span>
                      <span style={{ ...styles.metricValLarge, color: '#F86F03' }}>$765</span>
                    </div>
                  </div>
                  <div style={styles.budgetProgressBar}>
                    <div style={{ ...styles.budgetProgressFill, width: '38.8%' }} />
                  </div>
                </div>
              )}

              <div style={styles.mockupFooter}>
                <button
                  type="button"
                  onClick={handleStartPlanning}
                  style={styles.mockupActionBtn}
                >
                  ⚡ Start Your Own Itinerary
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. METRICS / STATS BAR */}
      <section style={styles.statsSection}>
        <div style={styles.statsContainer}>
          <div style={styles.statBox}>
            <span style={styles.statNumber}>100%</span>
            <span style={styles.statDesc}>Unified Flow Experience</span>
          </div>
          <div style={styles.statBox}>
            <span style={styles.statNumber}>50+</span>
            <span style={styles.statDesc}>Global Curated Cities</span>
          </div>
          <div style={styles.statBox}>
            <span style={styles.statNumber}>1-Click</span>
            <span style={styles.statDesc}>iCal (.ics) Sync</span>
          </div>
          <div style={styles.statBox}>
            <span style={styles.statNumber}>$0</span>
            <span style={styles.statDesc}>Free Forever</span>
          </div>
        </div>
      </section>

      {/* 4. CORE FEATURES SECTION (4 PILLARS) */}
      <section id="features" style={styles.featuresSection}>
        <div style={styles.sectionHeader}>
          <span style={styles.sectionSub}>THE GLOBETROTTER ADVANTAGE</span>
          <h2 style={styles.sectionTitle}>Everything You Need For Seamless Travel</h2>
          <p style={styles.sectionDescription}>
            Say goodbye to messy spreadsheets and disorganized notes. GlobeTrotter brings every phase of trip planning into a harmonious workspace.
          </p>
        </div>

        <div style={styles.featuresGrid}>
          {/* Card 1 */}
          <div style={styles.featureCard}>
            <div style={styles.featureIconWrap('#0F2C59')}>🗺️</div>
            <h3 style={styles.featureHeading}>Multi-City Route Engine</h3>
            <p style={styles.featureText}>
              Chain multiple destinations seamlessly. When you adjust the stay duration in one city, subsequent dates and itineraries update automatically.
            </p>
            <div style={styles.featurePill}>Auto Sequential Dates</div>
          </div>

          {/* Card 2 */}
          <div style={styles.featureCard}>
            <div style={styles.featureIconWrap('#00A896')}>🎯</div>
            <h3 style={styles.featureHeading}>Day-by-Day Activity Canvas</h3>
            <p style={styles.featureText}>
              Browse curated sights or add your own custom gems. Set exact start times, estimated duration, and costs mapped precisely to Day 1, Day 2, and beyond.
            </p>
            <div style={styles.featurePill}>Time & Duration Slotting</div>
          </div>

          {/* Card 3 */}
          <div style={styles.featureCard}>
            <div style={styles.featureIconWrap('#F86F03')}>💰</div>
            <h3 style={styles.featureHeading}>Smart Budget Intelligence</h3>
            <p style={styles.featureText}>
              Activity costs automatically feed into your overall trip balance. Track accommodation, food, and transit expenses with instant category visual breakdowns.
            </p>
            <div style={styles.featurePill}>Real-Time Cost Rollups</div>
          </div>

          {/* Card 4 */}
          <div style={styles.featureCard}>
            <div style={styles.featureIconWrap('#8B5CF6')}>📅</div>
            <h3 style={styles.featureHeading}>Visual Timeline & Sync</h3>
            <p style={styles.featureText}>
              Switch between Gantt-style city duration bars and day-by-day grids. Export full schedules to Google Calendar, Apple Calendar, or Outlook via `.ics`.
            </p>
            <div style={styles.featurePill}>1-Click iCal Export</div>
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS (THE 5 STEPS) */}
      <section id="how-it-works" style={styles.howSection}>
        <div style={styles.sectionHeader}>
          <span style={styles.sectionSub}>SIMPLE 5-STEP JOURNEY</span>
          <h2 style={styles.sectionTitle}>From Concept to Adventure</h2>
          <p style={styles.sectionDescription}>
            The natural travel journey designed so you always know where you are and what to do next.
          </p>
        </div>

        <div style={styles.stepsTimeline}>
          <div style={styles.stepCard}>
            <div style={styles.stepNumberBadge}>1</div>
            <h4 style={styles.stepTitle}>Plan New Trip</h4>
            <p style={styles.stepDesc}>Set your trip name, travel window dates, and target budget.</p>
          </div>

          <div style={styles.stepArrow}>➔</div>

          <div style={styles.stepCard}>
            <div style={styles.stepNumberBadge}>2</div>
            <h4 style={styles.stepTitle}>Add Destinations</h4>
            <p style={styles.stepDesc}>Select cities and allocate stay days with auto-computed dates.</p>
          </div>

          <div style={styles.stepArrow}>➔</div>

          <div style={styles.stepCard}>
            <div style={styles.stepNumberBadge}>3</div>
            <h4 style={styles.stepTitle}>Schedule Activities</h4>
            <p style={styles.stepDesc}>Populate each day with curated attractions, times, and costs.</p>
          </div>

          <div style={styles.stepArrow}>➔</div>

          <div style={styles.stepCard}>
            <div style={styles.stepNumberBadge}>4</div>
            <h4 style={styles.stepTitle}>Budget & Calendar</h4>
            <p style={styles.stepDesc}>Review live expense distribution and sync with your calendar.</p>
          </div>

          <div style={styles.stepArrow}>➔</div>

          <div style={styles.stepCard}>
            <div style={styles.stepNumberBadge}>5</div>
            <h4 style={styles.stepTitle}>Share & Travel</h4>
            <p style={styles.stepDesc}>Generate clean read-only links for friends and companions.</p>
          </div>
        </div>
      </section>

      {/* 6. FEATURED DESTINATIONS SHOWCASE */}
      <section id="destinations" style={styles.destinationsSection}>
        <div style={styles.sectionHeader}>
          <span style={styles.sectionSub}>TOP INSPIRATIONS</span>
          <h2 style={styles.sectionTitle}>Explore Global Destinations</h2>
          <p style={styles.sectionDescription}>
            Start planning directly from our handpicked destinations and curated local experiences.
          </p>
        </div>

        <div style={styles.destinationsGrid}>
          {displayDestinations.map((dest, i) => (
            <div
              key={i}
              onClick={() => handleDestinationClick(dest)}
              style={styles.destCard}
            >
              <div
                style={{
                  ...styles.destImage,
                  backgroundImage: `url(${dest.image})`,
                }}
              >
                <div style={styles.destOverlay}>
                  <span style={styles.destCostBadge}>{dest.cost}</span>
                  <span style={styles.destCategoryBadge}>{dest.category}</span>
                </div>
              </div>

              <div style={styles.destBody}>
                <div style={styles.destInfo}>
                  <h3 style={styles.destName}>{dest.name}</h3>
                  <span style={styles.destCountry}>📍 {dest.country}</span>
                </div>
                <p style={styles.destTag}>{dest.tag}</p>

                <div style={styles.destFooter}>
                  <span style={styles.destCtaText}>+ Plan Trip Here →</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={styles.destCtaCenter}>
          <button
            type="button"
            onClick={() => navigate('/discover')}
            style={styles.secondaryBrowseBtn}
          >
            🌍 Browse All Global Cities
          </button>
        </div>
      </section>

      {/* 7. TRAVELER REVIEWS / SOCIAL PROOF */}
      <section style={styles.reviewsSection}>
        <div style={styles.sectionHeader}>
          <span style={styles.sectionSub}>TRAVELER LOVED</span>
          <h2 style={styles.sectionTitle}>Trusted By Adventurers Worldwide</h2>
        </div>

        <div style={styles.reviewsGrid}>
          <div style={styles.reviewCard}>
            <div style={styles.reviewStars}>★★★★★</div>
            <p style={styles.reviewText}>
              "GlobeTrotter saved our 2-week Europe trip. The automatic date calculations when we changed our stay in Florence kept everything in perfect sync without manual re-planning."
            </p>
            <div style={styles.reviewerInfo}>
              <div style={styles.reviewerAvatar}>SM</div>
              <div>
                <strong style={styles.reviewerName}>Sarah Miller</strong>
                <span style={styles.reviewerTag}>Solo Traveler • London</span>
              </div>
            </div>
          </div>

          <div style={styles.reviewCard}>
            <div style={styles.reviewStars}>★★★★★</div>
            <p style={styles.reviewText}>
              "The calendar .ics export was a game changer for our family vacation. All our scheduled museum tickets and dinner slots showed up right on our iPhones."
            </p>
            <div style={styles.reviewerInfo}>
              <div style={styles.reviewerAvatar}>RK</div>
              <div>
                <strong style={styles.reviewerName}>Rahul Kapoor</strong>
                <span style={styles.reviewerTag}>Family Vacationer • Mumbai</span>
              </div>
            </div>
          </div>

          <div style={styles.reviewCard}>
            <div style={styles.reviewStars}>★★★★★</div>
            <p style={styles.reviewText}>
              "The budget auto-update feature is brilliant. Being able to see our total activity spend versus our remaining funds gave us total financial peace of mind."
            </p>
            <div style={styles.reviewerInfo}>
              <div style={styles.reviewerAvatar}>AL</div>
              <div>
                <strong style={styles.reviewerName}>Alexandre Laurent</strong>
                <span style={styles.reviewerTag}>Digital Nomad • Paris</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ ACCORDION SECTION */}
      <section id="faq" style={styles.faqSection}>
        <div style={styles.sectionHeader}>
          <span style={styles.sectionSub}>QUESTIONS & ANSWERS</span>
          <h2 style={styles.sectionTitle}>Frequently Asked Questions</h2>
        </div>

        <div style={styles.faqContainer}>
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                style={{
                  ...styles.faqItem,
                  borderColor: isOpen ? '#00A896' : '#E5E7EB',
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  style={styles.faqQuestionBtn}
                >
                  <span style={styles.faqQuestionText}>{faq.q}</span>
                  <span style={styles.faqToggleIcon}>{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && <div style={styles.faqAnswerText}>{faq.a}</div>}
              </div>
            );
          })}
        </div>
      </section>

      {/* 9. HIGH-IMPACT FINAL CTA BANNER */}
      <section style={styles.finalCtaSection}>
        <div style={styles.finalCtaCard}>
          <span style={styles.finalCtaBadge}>READY TO EXPLORE?</span>
          <h2 style={styles.finalCtaHeading}>
            Your Next Adventure Is One Click Away.
          </h2>
          <p style={styles.finalCtaSub}>
            Join thousands of travelers who plan smarter, budget seamlessly, and travel with confidence.
          </p>

          <div style={styles.finalCtaButtonGroup}>
            <button
              type="button"
              onClick={handleStartPlanning}
              style={styles.finalCtaPrimaryBtn}
              id="final-cta-start-btn"
            >
              + Start Planning Free ✈️
            </button>
            <button
              type="button"
              onClick={() => navigate('/discover')}
              style={styles.finalCtaSecondaryBtn}
            >
              🌍 Explore Destinations
            </button>
          </div>
        </div>
      </section>

      {/* 10. POLISHED FOOTER */}
      <footer style={styles.footer}>
        <div style={styles.footerContainer}>
          <div style={styles.footerBrandCol}>
            <div style={styles.footerBrand}>
              <span style={styles.footerBrandIcon}>✈️</span>
              <span style={styles.footerBrandTitle}>GlobeTrotter</span>
            </div>
            <p style={styles.footerDesc}>
              The intelligent, all-in-one travel workspace for multi-city itineraries, activity scheduling, and budget mastery.
            </p>
            <span style={styles.footerCopyright}>
              © {new Date().getFullYear()} GlobeTrotter. All rights reserved.
            </span>
          </div>

          <div style={styles.footerLinksCol}>
            <h4 style={styles.footerColTitle}>Navigation</h4>
            <Link to="/dashboard" style={styles.footerLink}>Dashboard</Link>
            <Link to="/trips" style={styles.footerLink}>My Trips</Link>
            <Link to="/discover" style={styles.footerLink}>Discover Cities</Link>
            <Link to="/discover/activities" style={styles.footerLink}>Activity Search</Link>
          </div>

          <div style={styles.footerLinksCol}>
            <h4 style={styles.footerColTitle}>Workspaces</h4>
            <Link to="/trips/new" style={styles.footerLink}>Itinerary Builder</Link>
            <Link to="/calendar" style={styles.footerLink}>Calendar & Timeline</Link>
            <Link to="/dashboard" style={styles.footerLink}>Budget Intelligence</Link>
            <Link to="/profile" style={styles.footerLink}>Travel Profile</Link>
          </div>

          <div style={styles.footerLinksCol}>
            <h4 style={styles.footerColTitle}>Platform</h4>
            <span style={styles.footerBadge}>⚡ Real-Time Django REST</span>
            <span style={styles.footerBadge}>🗓️ iCal (.ics) Sync</span>
            <span style={styles.footerBadge}>🔒 Secure JWT Protected</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

const styles = {
  landingPage: {
    minHeight: '100vh',
    backgroundColor: '#FDFBF7',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    color: '#0F2C59',
    overflowX: 'hidden',
  },

  // Navbar
  navbar: {
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid #E5E7EB',
  },
  navContainer: {
    maxWidth: '1240px',
    margin: '0 auto',
    padding: '0.9rem 1.5rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navBrand: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    textDecoration: 'none',
    color: '#0F2C59',
    fontSize: '1.4rem',
    fontWeight: 800,
  },
  brandIcon: {
    fontSize: '1.5rem',
  },
  brandText: {
    letterSpacing: '-0.02em',
  },
  navMenu: {
    display: 'flex',
    gap: '2rem',
    alignItems: 'center',
  },
  navLink: {
    textDecoration: 'none',
    color: '#4B5563',
    fontWeight: 600,
    fontSize: '0.925rem',
    transition: 'color 0.2s',
  },
  navActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  navLoginLink: {
    textDecoration: 'none',
    color: '#0F2C59',
    fontWeight: 700,
    fontSize: '0.925rem',
    padding: '0.5rem 1rem',
  },
  navPrimaryBtn: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    textDecoration: 'none',
    padding: '0.6rem 1.25rem',
    borderRadius: '10px',
    fontWeight: 700,
    fontSize: '0.925rem',
    border: 'none',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(15, 44, 89, 0.15)',
    transition: 'all 0.2s',
  },

  // Hero Section
  heroSection: {
    position: 'relative',
    padding: '4.5rem 1.5rem 5rem',
    background: 'radial-gradient(ellipse at 50% 0%, #E6F6F4 0%, #FDFBF7 70%)',
    overflow: 'hidden',
  },
  heroGlowBlobTop: {
    position: 'absolute',
    top: '-150px',
    left: '10%',
    width: '400px',
    height: '400px',
    borderRadius: '50%',
    background: 'rgba(0, 168, 150, 0.12)',
    filter: 'blur(90px)',
    pointerEvents: 'none',
  },
  heroGlowBlobRight: {
    position: 'absolute',
    top: '50px',
    right: '5%',
    width: '350px',
    height: '350px',
    borderRadius: '50%',
    background: 'rgba(248, 111, 3, 0.1)',
    filter: 'blur(90px)',
    pointerEvents: 'none',
  },
  heroContainer: {
    maxWidth: '1240px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
    gap: '3.5rem',
    alignItems: 'center',
  },
  heroContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  heroBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: '#E6F6F4',
    color: '#00594F',
    padding: '0.35rem 0.85rem',
    borderRadius: '20px',
    fontSize: '0.825rem',
    fontWeight: 700,
    width: 'fit-content',
    border: '1px solid #B2E4E0',
  },
  badgePulse: {
    color: '#00A896',
    fontSize: '0.75rem',
  },
  heroHeading: {
    fontSize: '3rem',
    fontWeight: 900,
    lineHeight: 1.15,
    margin: 0,
    letterSpacing: '-0.03em',
    color: '#0F2C59',
  },
  gradientText: {
    background: 'linear-gradient(135deg, #00A896 0%, #F86F03 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  heroSubtitle: {
    fontSize: '1.125rem',
    lineHeight: 1.6,
    color: '#4B5563',
    margin: 0,
  },

  // Quick Search Card
  quickSearchCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '0.75rem 1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    boxShadow: '0 10px 35px rgba(15, 44, 89, 0.12)',
    border: '1.5px solid #E5E7EB',
    flexWrap: 'wrap',
    marginTop: '0.5rem',
  },
  quickInputGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    flex: 1,
    minWidth: '130px',
  },
  quickIcon: {
    fontSize: '1.25rem',
  },
  quickInputWrap: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
  },
  quickLabel: {
    fontSize: '0.65rem',
    fontWeight: 800,
    color: '#6B7280',
    letterSpacing: '0.05em',
  },
  quickInput: {
    border: 'none',
    outline: 'none',
    fontSize: '0.875rem',
    fontWeight: 600,
    color: '#0F2C59',
    backgroundColor: 'transparent',
    padding: '0.2rem 0',
  },
  quickSelect: {
    border: 'none',
    outline: 'none',
    fontSize: '0.875rem',
    fontWeight: 600,
    color: '#0F2C59',
    backgroundColor: 'transparent',
    padding: '0.2rem 0',
    cursor: 'pointer',
  },
  quickDivider: {
    width: '1px',
    height: '32px',
    backgroundColor: '#E5E7EB',
  },
  quickSearchBtn: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '12px',
    padding: '0.75rem 1.5rem',
    fontSize: '0.95rem',
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(0, 168, 150, 0.3)',
    transition: 'all 0.2s',
  },
  heroTrustRow: {
    display: 'flex',
    gap: '1.5rem',
    flexWrap: 'wrap',
    fontSize: '0.825rem',
    fontWeight: 600,
    color: '#6B7280',
  },
  trustItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
  },

  // Hero Visual Preview Card
  heroVisualWrap: {
    display: 'flex',
    justifyContent: 'center',
  },
  mockupGlassCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '20px',
    padding: '1.75rem',
    boxShadow: '0 20px 50px rgba(15, 44, 89, 0.15)',
    border: '1.5px solid #E5E7EB',
    width: '100%',
    maxWidth: '480px',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  mockupHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  mockupTag: {
    fontSize: '0.7rem',
    fontWeight: 800,
    color: '#00A896',
    letterSpacing: '0.05em',
  },
  mockupTitle: {
    fontSize: '1.2rem',
    fontWeight: 800,
    color: '#0F2C59',
    margin: '0.2rem 0',
  },
  mockupMeta: {
    fontSize: '0.8rem',
    color: '#6B7280',
    margin: 0,
    fontWeight: 600,
  },
  mockupBadgeLive: {
    backgroundColor: '#ECFDF5',
    color: '#065F46',
    border: '1px solid #A7F3D0',
    fontSize: '0.75rem',
    fontWeight: 700,
    padding: '0.2rem 0.55rem',
    borderRadius: '20px',
  },
  mockupTabs: {
    display: 'flex',
    backgroundColor: '#F3F4F6',
    padding: '0.25rem',
    borderRadius: '10px',
    gap: '0.25rem',
  },
  mockupTabBtn: {
    flex: 1,
    padding: '0.4rem',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.8rem',
    fontWeight: 700,
    color: '#4B5563',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  mockupTabActive: {
    backgroundColor: '#FFFFFF',
    color: '#0F2C59',
    boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
  },
  mockupBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    minHeight: '180px',
    justifyContent: 'center',
  },
  mockupCityItem: (borderColor) => ({
    backgroundColor: '#F8FAFC',
    borderRadius: '10px',
    borderLeft: `5px solid ${borderColor}`,
    border: '1px solid #E2E8F0',
    borderLeftWidth: '5px',
    padding: '0.75rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  }),
  cityItemHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.825rem',
    fontWeight: 700,
    color: '#0F2C59',
  },
  cityPin: {
    color: '#0F2C59',
  },
  cityDates: {
    fontSize: '0.75rem',
    color: '#6B7280',
    fontWeight: 600,
  },
  activityRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.775rem',
    padding: '0.25rem 0.4rem',
    backgroundColor: '#FFFFFF',
    borderRadius: '6px',
    border: '1px solid #E5E7EB',
  },
  actTime: {
    color: '#00A896',
    fontWeight: 700,
    fontSize: '0.725rem',
  },
  actTitle: {
    fontWeight: 600,
    color: '#1F2937',
    flex: 1,
    marginLeft: '0.4rem',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  actCost: {
    fontWeight: 700,
    color: '#4B5563',
  },

  // Gantt visual
  ganttContainer: {
    display: 'flex',
    height: '48px',
    borderRadius: '10px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
    gap: '3px',
    padding: '3px',
    backgroundColor: '#E5E7EB',
  },
  ganttBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#FFFFFF',
    fontWeight: 700,
    fontSize: '0.775rem',
    borderRadius: '6px',
  },
  timelineHint: {
    textAlign: 'center',
    fontSize: '0.775rem',
    color: '#6B7280',
    fontWeight: 600,
    marginTop: '0.5rem',
  },

  // Budget visual
  budgetMetricsRow: {
    display: 'flex',
    justifyContent: 'space-between',
    textAlign: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: '10px',
    padding: '0.85rem',
    border: '1px solid #E2E8F0',
  },
  budgetMetricCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
  },
  metricTinyLabel: {
    fontSize: '0.675rem',
    fontWeight: 700,
    color: '#6B7280',
  },
  metricValLarge: {
    fontSize: '1.15rem',
    fontWeight: 800,
    color: '#0F2C59',
  },
  budgetProgressBar: {
    height: '10px',
    backgroundColor: '#E5E7EB',
    borderRadius: '20px',
    overflow: 'hidden',
  },
  budgetProgressFill: {
    height: '100%',
    backgroundColor: '#00A896',
    borderRadius: '20px',
  },
  mockupFooter: {
    borderTop: '1px solid #F3F4F6',
    paddingTop: '0.75rem',
  },
  mockupActionBtn: {
    width: '100%',
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '10px',
    padding: '0.65rem',
    fontWeight: 700,
    fontSize: '0.875rem',
    cursor: 'pointer',
  },

  // Stats Section
  statsSection: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    padding: '2.5rem 1.5rem',
  },
  statsContainer: {
    maxWidth: '1100px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '2rem',
    textAlign: 'center',
  },
  statBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  statNumber: {
    fontSize: '2.25rem',
    fontWeight: 900,
    color: '#00A896',
    letterSpacing: '-0.02em',
  },
  statDesc: {
    fontSize: '0.875rem',
    fontWeight: 600,
    opacity: 0.9,
  },

  // Common Section Header
  sectionHeader: {
    textAlign: 'center',
    maxWidth: '750px',
    margin: '0 auto 3rem',
  },
  sectionSub: {
    fontSize: '0.8rem',
    fontWeight: 800,
    color: '#00A896',
    letterSpacing: '0.08em',
  },
  sectionTitle: {
    fontSize: '2.25rem',
    fontWeight: 900,
    color: '#0F2C59',
    margin: '0.4rem 0 0.8rem',
    letterSpacing: '-0.02em',
  },
  sectionDescription: {
    fontSize: '1rem',
    lineHeight: 1.6,
    color: '#4B5563',
    margin: 0,
  },

  // Features Section
  featuresSection: {
    padding: '5.5rem 1.5rem',
    maxWidth: '1240px',
    margin: '0 auto',
  },
  featuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '2rem',
  },
  featureCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '18px',
    padding: '2rem',
    border: '1px solid #E5E7EB',
    boxShadow: '0 4px 20px rgba(15, 44, 89, 0.05)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    transition: 'transform 0.2s',
  },
  featureIconWrap: (bg) => ({
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    backgroundColor: bg,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
    color: '#FFFFFF',
  }),
  featureHeading: {
    fontSize: '1.25rem',
    fontWeight: 800,
    color: '#0F2C59',
    margin: '0.25rem 0',
  },
  featureText: {
    fontSize: '0.9rem',
    lineHeight: 1.55,
    color: '#4B5563',
    margin: 0,
    flex: 1,
  },
  featurePill: {
    alignSelf: 'flex-start',
    backgroundColor: '#F3F4F6',
    color: '#374151',
    padding: '0.25rem 0.65rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: 700,
    marginTop: '0.5rem',
  },

  // How It Works Section
  howSection: {
    backgroundColor: '#F3F4F6',
    padding: '5.5rem 1.5rem',
  },
  stepsTimeline: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    alignItems: 'stretch',
    justifyContent: 'space-between',
    gap: '1rem',
    flexWrap: 'wrap',
  },
  stepCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '1.5rem',
    flex: 1,
    minWidth: '180px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.04)',
    border: '1px solid #E5E7EB',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  stepNumberBadge: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 900,
    fontSize: '1rem',
  },
  stepTitle: {
    fontSize: '1.05rem',
    fontWeight: 800,
    color: '#0F2C59',
    margin: '0.2rem 0',
  },
  stepDesc: {
    fontSize: '0.85rem',
    color: '#4B5563',
    lineHeight: 1.45,
    margin: 0,
  },
  stepArrow: {
    display: 'flex',
    alignItems: 'center',
    color: '#9CA3AF',
    fontWeight: 900,
    fontSize: '1.25rem',
  },

  // Destinations Section
  destinationsSection: {
    padding: '5.5rem 1.5rem',
    maxWidth: '1240px',
    margin: '0 auto',
  },
  destinationsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '2rem',
  },
  destCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '18px',
    overflow: 'hidden',
    boxShadow: '0 4px 18px rgba(15, 44, 89, 0.06)',
    border: '1px solid #E5E7EB',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
    display: 'flex',
    flexDirection: 'column',
  },
  destImage: {
    height: '190px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
  },
  destOverlay: {
    position: 'absolute',
    top: '0.85rem',
    left: '0.85rem',
    right: '0.85rem',
    display: 'flex',
    justifyContent: 'space-between',
  },
  destCostBadge: {
    backgroundColor: 'rgba(15, 44, 89, 0.85)',
    color: '#FFFFFF',
    padding: '0.2rem 0.55rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 700,
    backdropFilter: 'blur(4px)',
  },
  destCategoryBadge: {
    backgroundColor: 'rgba(0, 168, 150, 0.9)',
    color: '#FFFFFF',
    padding: '0.2rem 0.55rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 700,
    backdropFilter: 'blur(4px)',
  },
  destBody: {
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    gap: '0.4rem',
  },
  destInfo: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  destName: {
    fontSize: '1.25rem',
    fontWeight: 800,
    color: '#0F2C59',
    margin: 0,
  },
  destCountry: {
    fontSize: '0.85rem',
    color: '#6B7280',
    fontWeight: 600,
  },
  destTag: {
    fontSize: '0.85rem',
    color: '#4B5563',
    margin: 0,
    flex: 1,
  },
  destFooter: {
    borderTop: '1px solid #F3F4F6',
    paddingTop: '0.75rem',
    marginTop: '0.5rem',
  },
  destCtaText: {
    color: '#00A896',
    fontWeight: 800,
    fontSize: '0.875rem',
  },
  destCtaCenter: {
    textAlign: 'center',
    marginTop: '3rem',
  },
  secondaryBrowseBtn: {
    backgroundColor: '#FFFFFF',
    color: '#0F2C59',
    border: '2px solid #0F2C59',
    borderRadius: '12px',
    padding: '0.85rem 2rem',
    fontWeight: 800,
    fontSize: '1rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },

  // Reviews Section
  reviewsSection: {
    backgroundColor: '#FDFBF7',
    padding: '5.5rem 1.5rem',
    borderTop: '1px solid #E5E7EB',
  },
  reviewsGrid: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '2rem',
  },
  reviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '18px',
    padding: '2rem',
    boxShadow: '0 4px 15px rgba(0,0,0,0.04)',
    border: '1px solid #E5E7EB',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  reviewStars: {
    color: '#F86F03',
    fontSize: '1.1rem',
    letterSpacing: '2px',
  },
  reviewText: {
    fontSize: '0.925rem',
    lineHeight: 1.6,
    color: '#374151',
    margin: 0,
    flex: 1,
    fontStyle: 'italic',
  },
  reviewerInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    borderTop: '1px solid #F3F4F6',
    paddingTop: '0.75rem',
  },
  reviewerAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: '#E6F6F4',
    color: '#00594F',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 800,
    fontSize: '0.85rem',
  },
  reviewerName: {
    display: 'block',
    fontSize: '0.9rem',
    color: '#0F2C59',
  },
  reviewerTag: {
    fontSize: '0.75rem',
    color: '#6B7280',
  },

  // FAQ Section
  faqSection: {
    padding: '5.5rem 1.5rem',
    maxWidth: '850px',
    margin: '0 auto',
  },
  faqContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  faqItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    border: '1.5px solid #E5E7EB',
    overflow: 'hidden',
    transition: 'border-color 0.2s',
  },
  faqQuestionBtn: {
    width: '100%',
    padding: '1.25rem 1.5rem',
    backgroundColor: 'transparent',
    border: 'none',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    textAlign: 'left',
    cursor: 'pointer',
  },
  faqQuestionText: {
    fontSize: '1.05rem',
    fontWeight: 700,
    color: '#0F2C59',
  },
  faqToggleIcon: {
    fontSize: '1.5rem',
    color: '#00A896',
    fontWeight: 700,
  },
  faqAnswerText: {
    padding: '0 1.5rem 1.25rem',
    fontSize: '0.925rem',
    lineHeight: 1.6,
    color: '#4B5563',
  },

  // Final CTA Section
  finalCtaSection: {
    padding: '4rem 1.5rem 6rem',
    maxWidth: '1240px',
    margin: '0 auto',
  },
  finalCtaCard: {
    backgroundColor: '#0F2C59',
    borderRadius: '24px',
    padding: '4rem 2rem',
    textAlign: 'center',
    color: '#FFFFFF',
    boxShadow: '0 20px 60px rgba(15, 44, 89, 0.25)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1.25rem',
  },
  finalCtaBadge: {
    fontSize: '0.8rem',
    fontWeight: 800,
    color: '#00A896',
    letterSpacing: '0.08em',
  },
  finalCtaHeading: {
    fontSize: '2.5rem',
    fontWeight: 900,
    margin: 0,
    letterSpacing: '-0.02em',
    maxWidth: '700px',
  },
  finalCtaSub: {
    fontSize: '1.1rem',
    opacity: 0.9,
    margin: 0,
    maxWidth: '600px',
    lineHeight: 1.5,
  },
  finalCtaButtonGroup: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: '1rem',
  },
  finalCtaPrimaryBtn: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '12px',
    padding: '0.9rem 2rem',
    fontSize: '1.05rem',
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(0, 168, 150, 0.4)',
  },
  finalCtaSecondaryBtn: {
    backgroundColor: 'transparent',
    color: '#FFFFFF',
    border: '2px solid rgba(255, 255, 255, 0.4)',
    borderRadius: '12px',
    padding: '0.9rem 2rem',
    fontSize: '1.05rem',
    fontWeight: 800,
    cursor: 'pointer',
  },

  // Footer
  footer: {
    backgroundColor: '#091A36',
    color: '#9CA3AF',
    padding: '4rem 1.5rem 2rem',
    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
  },
  footerContainer: {
    maxWidth: '1240px',
    margin: '0 auto',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '3rem',
  },
  footerBrandCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  footerBrand: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#FFFFFF',
    fontSize: '1.35rem',
    fontWeight: 800,
  },
  footerBrandIcon: {
    fontSize: '1.4rem',
  },
  footerBrandTitle: {
    letterSpacing: '-0.02em',
  },
  footerDesc: {
    fontSize: '0.85rem',
    lineHeight: 1.55,
    margin: 0,
  },
  footerCopyright: {
    fontSize: '0.775rem',
    marginTop: '0.5rem',
    opacity: 0.7,
  },
  footerLinksCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.65rem',
  },
  footerColTitle: {
    color: '#FFFFFF',
    fontSize: '0.95rem',
    fontWeight: 700,
    marginBottom: '0.4rem',
  },
  footerLink: {
    color: '#9CA3AF',
    textDecoration: 'none',
    fontSize: '0.85rem',
    transition: 'color 0.2s',
  },
  footerBadge: {
    fontSize: '0.8rem',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: '0.35rem 0.65rem',
    borderRadius: '6px',
    width: 'fit-content',
    color: '#D1D5DB',
  },
};
