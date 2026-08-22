import React from 'react';

export const CATEGORY_CONFIG = {
  Transport: {
    icon: '✈️',
    color: '#00A896', // Tropical Teal
    bgColor: '#E6F6F4',
    description: 'Flights, trains, car rentals, local transit & taxis',
  },
  Accommodation: {
    icon: '🏨',
    color: '#0F2C59', // Deep Ocean Blue
    bgColor: '#E7ECF3',
    description: 'Hotels, resorts, apartments, hostels & stays',
  },
  Activities: {
    icon: '🎯',
    color: '#F86F03', // Sunset Orange
    bgColor: '#FEF1E6',
    description: 'Tours, museums, attractions & scheduled activities',
  },
  Meals: {
    icon: '🍽️',
    color: '#10B981', // Nature Emerald
    bgColor: '#ECFDF5',
    description: 'Restaurants, street food, groceries & dining',
  },
  Miscellaneous: {
    icon: '🛍️',
    color: '#8B5CF6', // Purple
    bgColor: '#F5F3FF',
    description: 'Shopping, souvenirs, tips & unplanned expenses',
  },
};

export default function CostBreakdown({
  categoryBreakdown = {},
  categoryPercentages = {},
  totalCost = 0,
  selectedCategory = 'ALL',
  onSelectCategory,
}) {
  const categories = ['Transport', 'Accommodation', 'Activities', 'Meals', 'Miscellaneous'];

  return (
    <div style={styles.container}>
      <div style={styles.headerRow}>
        <div>
          <h3 style={styles.title}>Category Breakdown 📑</h3>
          <p style={styles.subtitle}>
            Estimated and logged costs grouped across standard travel categories.
          </p>
        </div>

        {selectedCategory !== 'ALL' && (
          <button
            type="button"
            onClick={() => onSelectCategory && onSelectCategory('ALL')}
            style={styles.clearFilterBtn}
          >
            Show All Categories
          </button>
        )}
      </div>

      <div style={styles.categoryGrid}>
        {categories.map((catKey) => {
          const config = CATEGORY_CONFIG[catKey] || {
            icon: '📌',
            color: '#6B7280',
            bgColor: '#F3F4F6',
            description: '',
          };
          const amount = Number(categoryBreakdown[catKey] || 0);
          const percentage = Number(categoryPercentages[catKey] || 0);
          const isSelected = selectedCategory === catKey;

          return (
            <div
              key={catKey}
              onClick={() => onSelectCategory && onSelectCategory(isSelected ? 'ALL' : catKey)}
              style={{
                ...styles.categoryCard,
                borderColor: isSelected ? config.color : '#E5E7EB',
                backgroundColor: isSelected ? config.bgColor : '#FFFFFF',
                boxShadow: isSelected
                  ? `0 4px 15px rgba(0,0,0,0.08)`
                  : '0 2px 8px rgba(0,0,0,0.03)',
              }}
              className="category-card"
            >
              <div style={styles.cardTop}>
                <div style={styles.iconTitleRow}>
                  <span
                    style={{
                      ...styles.iconBadge,
                      backgroundColor: config.bgColor,
                    }}
                  >
                    {config.icon}
                  </span>
                  <div>
                    <span style={styles.categoryName}>{catKey}</span>
                    <span style={styles.percentageText}>{percentage.toFixed(1)}% of total</span>
                  </div>
                </div>

                <div style={styles.amountDisplay}>
                  ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>

              {/* Category Progress Bar */}
              <div style={styles.progressTrack}>
                <div
                  style={{
                    ...styles.progressBar,
                    width: `${Math.min(100, percentage)}%`,
                    backgroundColor: config.color,
                  }}
                />
              </div>

              <div style={styles.descriptionText}>
                {config.description}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: '0.75rem',
  },
  title: {
    fontSize: '1.2rem',
    fontWeight: 800,
    color: '#0F2C59',
    margin: '0 0 0.2rem 0',
  },
  subtitle: {
    fontSize: '0.85rem',
    color: '#6B7280',
    margin: 0,
  },
  clearFilterBtn: {
    backgroundColor: '#F3F4F6',
    color: '#374151',
    border: '1px solid #D1D5DB',
    padding: '0.35rem 0.75rem',
    borderRadius: '6px',
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  categoryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1rem',
  },
  categoryCard: {
    borderRadius: '12px',
    padding: '1.15rem',
    border: '1px solid #E5E7EB',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  cardTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '0.5rem',
  },
  iconTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.65rem',
  },
  iconBadge: {
    fontSize: '1.25rem',
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryName: {
    display: 'block',
    fontSize: '0.95rem',
    fontWeight: 700,
    color: '#1F2937',
  },
  percentageText: {
    display: 'block',
    fontSize: '0.75rem',
    color: '#6B7280',
    fontWeight: 500,
  },
  amountDisplay: {
    fontSize: '1.15rem',
    fontWeight: 800,
    color: '#0F2C59',
    whiteSpace: 'nowrap',
  },
  progressTrack: {
    width: '100%',
    height: '6px',
    backgroundColor: '#F3F4F6',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: '3px',
    transition: 'width 0.4s ease',
  },
  descriptionText: {
    fontSize: '0.75rem',
    color: '#9CA3AF',
    lineHeight: 1.3,
  },
};
