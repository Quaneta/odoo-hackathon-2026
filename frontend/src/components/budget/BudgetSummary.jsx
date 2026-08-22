import React from 'react';

export default function BudgetSummary({ budgetData, onEditTargetBudget }) {
  if (!budgetData) return null;

  const targetBudget = Number(budgetData.target_budget || 0);
  const totalCost = Number(budgetData.total_cost || 0);
  const remainingBudget = Number(budgetData.remaining_budget || 0);
  const utilization = Math.max(0, Number(budgetData.budget_utilization || 0));
  const avgCostPerDay = Number(budgetData.average_cost_per_day || 0);
  const durationDays = Number(budgetData.trip_duration_days || 1);
  const isOverBudget = budgetData.is_over_budget || (targetBudget > 0 && totalCost > targetBudget);
  const overBudgetAmount = Number(budgetData.over_budget_amount || Math.max(0, totalCost - targetBudget));

  // Determine visual status state
  let statusBadge = {
    text: 'Under Budget',
    bg: '#ECFDF5',
    color: '#065F46',
    border: '#A7F3D0',
    icon: '✨',
  };

  if (isOverBudget) {
    statusBadge = {
      text: 'Over Budget',
      bg: '#FEF2F2',
      color: '#991B1B',
      border: '#FECACA',
      icon: '⚠️',
    };
  } else if (targetBudget > 0 && utilization >= 85) {
    statusBadge = {
      text: 'Near Budget Limit',
      bg: '#FFFBEB',
      color: '#92400E',
      border: '#FDE68A',
      icon: '⚡',
    };
  }

  // Utilization progress bar color
  const getProgressBarColor = () => {
    if (isOverBudget) return '#EF4444';
    if (utilization >= 85) return '#F59E0B';
    return '#00A896';
  };

  return (
    <div style={styles.container}>
      {/* Over-Budget Alert Warning Banner */}
      {isOverBudget && (
        <div style={styles.warningBanner} id="budget-over-warning-banner">
          <div style={styles.warningIcon}>⚠️</div>
          <div style={styles.warningContent}>
            <div style={styles.warningTitle}>Budget Limit Exceeded!</div>
            <div style={styles.warningMessage}>
              You are <strong>${overBudgetAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong> over your planned budget. Consider reviewing high-cost items or adjusting your target budget.
            </div>
          </div>
          {onEditTargetBudget && (
            <button
              onClick={onEditTargetBudget}
              style={styles.adjustBudgetBtn}
              type="button"
            >
              Adjust Target
            </button>
          )}
        </div>
      )}

      {/* Main Metrics 5-Card Grid */}
      <div style={styles.metricsGrid}>
        {/* 1. Target Budget */}
        <div style={styles.metricCard}>
          <div style={styles.cardHeader}>
            <span style={styles.cardLabel}>Target Budget</span>
            <span style={styles.cardIcon}>🎯</span>
          </div>
          <div style={styles.cardValue} id="summary-target-budget">
            ${targetBudget.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div style={styles.cardFooter}>
            <button
              type="button"
              onClick={onEditTargetBudget}
              style={styles.inlineEditBtn}
              id="edit-target-budget-btn"
            >
              ✏️ Set / Edit Limit
            </button>
          </div>
        </div>

        {/* 2. Total Estimated Cost */}
        <div style={styles.metricCard}>
          <div style={styles.cardHeader}>
            <span style={styles.cardLabel}>Total Estimated Cost</span>
            <span style={styles.cardIcon}>💸</span>
          </div>
          <div
            style={{
              ...styles.cardValue,
              color: isOverBudget ? '#DC2626' : '#0F2C59',
            }}
            id="summary-total-cost"
          >
            ${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div style={styles.cardFooter}>
            <span style={styles.subText}>Across {budgetData.expenses_count || 0} recorded items</span>
          </div>
        </div>

        {/* 3. Remaining Balance */}
        <div style={styles.metricCard}>
          <div style={styles.cardHeader}>
            <span style={styles.cardLabel}>Remaining Balance</span>
            <span style={styles.cardIcon}>{statusBadge.icon}</span>
          </div>
          <div
            style={{
              ...styles.cardValue,
              color: isOverBudget ? '#DC2626' : '#059669',
            }}
            id="summary-remaining-balance"
          >
            {remainingBudget < 0 ? '-' : ''}$
            {Math.abs(remainingBudget).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div style={styles.cardFooter}>
            <span
              style={{
                ...styles.statusTag,
                backgroundColor: statusBadge.bg,
                color: statusBadge.color,
                border: `1px solid ${statusBadge.border}`,
              }}
              id="budget-status-tag"
            >
              {statusBadge.text}
            </span>
          </div>
        </div>

        {/* 4. Average Cost Per Day */}
        <div style={styles.metricCard}>
          <div style={styles.cardHeader}>
            <span style={styles.cardLabel}>Average Cost / Day</span>
            <span style={styles.cardIcon}>📅</span>
          </div>
          <div style={styles.cardValue} id="summary-avg-cost-day">
            ${avgCostPerDay.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div style={styles.cardFooter}>
            <span style={styles.subText}>
              Over {durationDays} {durationDays === 1 ? 'trip day' : 'trip days'}
            </span>
          </div>
        </div>

        {/* 5. Budget Utilization */}
        <div style={styles.metricCard}>
          <div style={styles.cardHeader}>
            <span style={styles.cardLabel}>Budget Utilization</span>
            <span style={styles.cardIcon}>📊</span>
          </div>
          <div
            style={{
              ...styles.cardValue,
              color: getProgressBarColor(),
            }}
            id="summary-utilization"
          >
            {targetBudget > 0 ? `${utilization.toFixed(1)}%` : 'N/A'}
          </div>
          <div style={styles.cardFooter}>
            {targetBudget > 0 ? (
              <div style={styles.progressContainer}>
                <div
                  style={{
                    ...styles.progressBar,
                    width: `${Math.min(100, utilization)}%`,
                    backgroundColor: getProgressBarColor(),
                  }}
                />
              </div>
            ) : (
              <span style={styles.subText}>Target not set</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  warningBanner: {
    backgroundColor: '#FEF2F2',
    border: '1px solid #F87171',
    borderRadius: '12px',
    padding: '1rem 1.25rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    boxShadow: '0 4px 12px rgba(239, 68, 68, 0.1)',
  },
  warningIcon: {
    fontSize: '1.75rem',
  },
  warningContent: {
    flex: 1,
  },
  warningTitle: {
    fontWeight: 800,
    fontSize: '0.95rem',
    color: '#991B1B',
    marginBottom: '0.2rem',
  },
  warningMessage: {
    fontSize: '0.88rem',
    color: '#7F1D1D',
    lineHeight: 1.4,
  },
  adjustBudgetBtn: {
    backgroundColor: '#DC2626',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.5rem 1rem',
    fontSize: '0.85rem',
    fontWeight: 700,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    boxShadow: '0 2px 6px rgba(220, 38, 38, 0.3)',
  },
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '1rem',
  },
  metricCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    padding: '1.25rem',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.04)',
    border: '1px solid #E5E7EB',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    gap: '0.5rem',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLabel: {
    fontSize: '0.78rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    color: '#6B7280',
  },
  cardIcon: {
    fontSize: '1.15rem',
  },
  cardValue: {
    fontSize: '1.5rem',
    fontWeight: 800,
    color: '#0F2C59',
    lineHeight: 1.15,
  },
  cardFooter: {
    display: 'flex',
    alignItems: 'center',
    minHeight: '24px',
  },
  inlineEditBtn: {
    background: 'none',
    border: 'none',
    padding: 0,
    color: '#00A896',
    fontSize: '0.8rem',
    fontWeight: 700,
    cursor: 'pointer',
    textDecoration: 'underline',
  },
  subText: {
    fontSize: '0.75rem',
    color: '#9CA3AF',
    fontWeight: 500,
  },
  statusTag: {
    fontSize: '0.72rem',
    fontWeight: 700,
    padding: '0.2rem 0.55rem',
    borderRadius: '6px',
    display: 'inline-block',
  },
  progressContainer: {
    width: '100%',
    height: '6px',
    backgroundColor: '#E5E7EB',
    borderRadius: '3px',
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: '3px',
    transition: 'width 0.3s ease',
  },
};
