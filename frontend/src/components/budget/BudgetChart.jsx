import React, { useState } from 'react';
import { CATEGORY_CONFIG } from './CostBreakdown';

export default function BudgetChart({
  categoryBreakdown = {},
  categoryPercentages = {},
  totalCost = 0,
}) {
  const [hoveredCategory, setHoveredCategory] = useState(null);
  const [chartType, setChartType] = useState('donut'); // 'donut' | 'bars'

  const categories = ['Transport', 'Accommodation', 'Activities', 'Meals', 'Miscellaneous'];
  const hasExpenses = Number(totalCost) > 0;

  // Calculate SVG Pie/Donut Slices
  let cumulativeAngle = 0;
  const radius = 80;
  const innerRadius = 52;
  const center = 100;

  const slices = categories.map((catKey) => {
    const percentage = Number(categoryPercentages[catKey] || 0);
    const amount = Number(categoryBreakdown[catKey] || 0);
    const config = CATEGORY_CONFIG[catKey] || { color: '#9CA3AF', icon: '•' };

    if (percentage <= 0) {
      return { catKey, percentage: 0, amount: 0, path: '', config };
    }

    const angle = (percentage / 100) * 360;
    const startAngle = cumulativeAngle;
    const endAngle = cumulativeAngle + angle;
    cumulativeAngle += angle;

    // Convert polar to cartesian coordinates
    const startRad = ((startAngle - 90) * Math.PI) / 180.0;
    const endRad = ((endAngle - 90) * Math.PI) / 180.0;

    const x1 = center + radius * Math.cos(startRad);
    const y1 = center + radius * Math.sin(startRad);
    const x2 = center + radius * Math.cos(endRad);
    const y2 = center + radius * Math.sin(endRad);

    const x3 = center + innerRadius * Math.cos(endRad);
    const y3 = center + innerRadius * Math.sin(endRad);
    const x4 = center + innerRadius * Math.cos(startRad);
    const y4 = center + innerRadius * Math.sin(startRad);

    const largeArcFlag = angle > 180 ? 1 : 0;

    const pathData = [
      `M ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      `L ${x3} ${y3}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x4} ${y4}`,
      'Z',
    ].join(' ');

    return {
      catKey,
      percentage,
      amount,
      path: pathData,
      config,
    };
  });

  return (
    <div style={styles.card}>
      <div style={styles.headerRow}>
        <div>
          <h3 style={styles.title}>Visual Cost Distribution 📊</h3>
          <p style={styles.subtitle}>
            Interactive category allocation breakdown.
          </p>
        </div>

        <div style={styles.toggleGroup}>
          <button
            type="button"
            onClick={() => setChartType('donut')}
            style={{
              ...styles.toggleBtn,
              backgroundColor: chartType === 'donut' ? '#0F2C59' : '#FFFFFF',
              color: chartType === 'donut' ? '#FFFFFF' : '#4B5563',
            }}
          >
            🍩 Donut
          </button>
          <button
            type="button"
            onClick={() => setChartType('bars')}
            style={{
              ...styles.toggleBtn,
              backgroundColor: chartType === 'bars' ? '#0F2C59' : '#FFFFFF',
              color: chartType === 'bars' ? '#FFFFFF' : '#4B5563',
            }}
          >
            📊 Bars
          </button>
        </div>
      </div>

      {!hasExpenses ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>📈</div>
          <div style={styles.emptyTitle}>No expense data to visualize</div>
          <div style={styles.emptySub}>
            Add trip expenses or scheduled activities to see your interactive cost distribution chart.
          </div>
        </div>
      ) : chartType === 'donut' ? (
        <div style={styles.donutContainer}>
          {/* SVG Donut */}
          <div style={styles.svgWrapper}>
            <svg
              viewBox="0 0 200 200"
              style={styles.svg}
              onMouseLeave={() => setHoveredCategory(null)}
            >
              {slices.map((slice) => {
                if (!slice.path) return null;
                const isHovered = hoveredCategory === slice.catKey;
                return (
                  <path
                    key={slice.catKey}
                    d={slice.path}
                    fill={slice.config.color}
                    opacity={hoveredCategory && !isHovered ? 0.45 : 1}
                    transform={isHovered ? 'scale(1.03) translate(-3, -3)' : ''}
                    style={{
                      transition: 'all 0.2s ease',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={() => setHoveredCategory(slice.catKey)}
                  />
                );
              })}
            </svg>

            {/* Center Summary Label */}
            <div style={styles.donutCenterLabel}>
              {hoveredCategory ? (
                <>
                  <span style={styles.hoveredCatName}>
                    {CATEGORY_CONFIG[hoveredCategory]?.icon} {hoveredCategory}
                  </span>
                  <span style={styles.hoveredAmount}>
                    ${Number(categoryBreakdown[hoveredCategory] || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </span>
                  <span style={styles.hoveredPct}>
                    {Number(categoryPercentages[hoveredCategory] || 0).toFixed(1)}%
                  </span>
                </>
              ) : (
                <>
                  <span style={styles.centerSub}>Total Cost</span>
                  <span style={styles.centerTotal}>
                    ${Number(totalCost).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                  </span>
                  <span style={styles.centerHint}>Hover to inspect</span>
                </>
              )}
            </div>
          </div>

          {/* Interactive Legend */}
          <div style={styles.legendContainer}>
            {categories.map((catKey) => {
              const config = CATEGORY_CONFIG[catKey] || { color: '#9CA3AF', icon: '•' };
              const amount = Number(categoryBreakdown[catKey] || 0);
              const pct = Number(categoryPercentages[catKey] || 0);
              const isHovered = hoveredCategory === catKey;

              return (
                <div
                  key={catKey}
                  style={{
                    ...styles.legendItem,
                    backgroundColor: isHovered ? config.bgColor : 'transparent',
                  }}
                  onMouseEnter={() => setHoveredCategory(catKey)}
                  onMouseLeave={() => setHoveredCategory(null)}
                >
                  <div style={styles.legendLeft}>
                    <span
                      style={{
                        ...styles.colorDot,
                        backgroundColor: config.color,
                      }}
                    />
                    <span style={styles.legendIcon}>{config.icon}</span>
                    <span style={styles.legendLabel}>{catKey}</span>
                  </div>

                  <div style={styles.legendRight}>
                    <span style={styles.legendAmount}>
                      ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span style={styles.legendPct}>({pct.toFixed(1)}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Horizontal Stacked & Individual Bars View */
        <div style={styles.barsContainer}>
          {/* Total Stacked Bar */}
          <div style={styles.stackedBarTrack}>
            {categories.map((catKey) => {
              const pct = Number(categoryPercentages[catKey] || 0);
              const config = CATEGORY_CONFIG[catKey] || { color: '#9CA3AF' };
              if (pct <= 0) return null;
              return (
                <div
                  key={catKey}
                  title={`${catKey}: ${pct.toFixed(1)}%`}
                  style={{
                    width: `${pct}%`,
                    backgroundColor: config.color,
                    height: '100%',
                    transition: 'width 0.4s ease',
                  }}
                />
              );
            })}
          </div>

          {/* Individual Category Row Bars */}
          <div style={styles.barList}>
            {categories.map((catKey) => {
              const config = CATEGORY_CONFIG[catKey] || { color: '#9CA3AF', icon: '•' };
              const amount = Number(categoryBreakdown[catKey] || 0);
              const pct = Number(categoryPercentages[catKey] || 0);

              return (
                <div key={catKey} style={styles.barRow}>
                  <div style={styles.barHeader}>
                    <span style={styles.barCategoryLabel}>
                      {config.icon} {catKey}
                    </span>
                    <div style={styles.barValGroup}>
                      <span style={styles.barAmount}>
                        ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                      <span style={styles.barPercentageBadge}>{pct.toFixed(1)}%</span>
                    </div>
                  </div>
                  <div style={styles.barTrack}>
                    <div
                      style={{
                        ...styles.barFill,
                        width: `${Math.min(100, pct)}%`,
                        backgroundColor: config.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '1.75rem',
    boxShadow: '0 4px 15px rgba(15, 44, 89, 0.05)',
    border: '1px solid #E5E7EB',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  toggleGroup: {
    display: 'flex',
    backgroundColor: '#F3F4F6',
    padding: '0.2rem',
    borderRadius: '8px',
    border: '1px solid #E5E7EB',
  },
  toggleBtn: {
    border: 'none',
    padding: '0.35rem 0.85rem',
    borderRadius: '6px',
    fontSize: '0.8rem',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem 1.5rem',
  },
  emptyIcon: {
    fontSize: '2.5rem',
    marginBottom: '0.5rem',
  },
  emptyTitle: {
    fontSize: '1.1rem',
    fontWeight: 700,
    color: '#0F2C59',
    marginBottom: '0.25rem',
  },
  emptySub: {
    fontSize: '0.85rem',
    color: '#6B7280',
    maxWidth: '400px',
    margin: '0 auto',
  },
  donutContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: '2rem',
    padding: '0.5rem 0',
  },
  svgWrapper: {
    position: 'relative',
    width: '210px',
    height: '210px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    width: '100%',
    height: '100%',
  },
  donutCenterLabel: {
    position: 'absolute',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
    textAlign: 'center',
  },
  centerSub: {
    fontSize: '0.72rem',
    color: '#6B7280',
    textTransform: 'uppercase',
    fontWeight: 700,
  },
  centerTotal: {
    fontSize: '1.25rem',
    fontWeight: 800,
    color: '#0F2C59',
    lineHeight: 1.2,
  },
  centerHint: {
    fontSize: '0.68rem',
    color: '#9CA3AF',
  },
  hoveredCatName: {
    fontSize: '0.8rem',
    fontWeight: 700,
    color: '#1F2937',
  },
  hoveredAmount: {
    fontSize: '1.15rem',
    fontWeight: 800,
    color: '#0F2C59',
  },
  hoveredPct: {
    fontSize: '0.75rem',
    color: '#00A896',
    fontWeight: 700,
  },
  legendContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
    flex: 1,
    minWidth: '240px',
    maxWidth: '380px',
  },
  legendItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.45rem 0.75rem',
    borderRadius: '8px',
    transition: 'background-color 0.15s ease',
    cursor: 'pointer',
  },
  legendLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  colorDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
  },
  legendIcon: {
    fontSize: '0.95rem',
  },
  legendLabel: {
    fontSize: '0.88rem',
    fontWeight: 600,
    color: '#374151',
  },
  legendRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  legendAmount: {
    fontSize: '0.88rem',
    fontWeight: 700,
    color: '#0F2C59',
  },
  legendPct: {
    fontSize: '0.78rem',
    color: '#6B7280',
    minWidth: '45px',
    textAlign: 'right',
  },
  barsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
    padding: '0.5rem 0',
  },
  stackedBarTrack: {
    display: 'flex',
    height: '16px',
    backgroundColor: '#F3F4F6',
    borderRadius: '8px',
    overflow: 'hidden',
    border: '1px solid #E5E7EB',
  },
  barList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
  },
  barRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  barHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  barCategoryLabel: {
    fontSize: '0.88rem',
    fontWeight: 600,
    color: '#374151',
  },
  barValGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
  },
  barAmount: {
    fontSize: '0.88rem',
    fontWeight: 700,
    color: '#0F2C59',
  },
  barPercentageBadge: {
    fontSize: '0.72rem',
    fontWeight: 700,
    backgroundColor: '#F3F4F6',
    color: '#4B5563',
    padding: '0.15rem 0.45rem',
    borderRadius: '4px',
  },
  barTrack: {
    width: '100%',
    height: '8px',
    backgroundColor: '#F3F4F6',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: '4px',
    transition: 'width 0.4s ease',
  },
};
