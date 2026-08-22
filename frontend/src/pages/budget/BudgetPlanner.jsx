import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import BudgetSummary from '../../components/budget/BudgetSummary';
import CostBreakdown, { CATEGORY_CONFIG } from '../../components/budget/CostBreakdown';
import BudgetChart from '../../components/budget/BudgetChart';
import ExpenseModal from '../../components/budget/ExpenseModal';
import TargetBudgetModal from '../../components/budget/TargetBudgetModal';
import budgetService from '../../services/budgetService';
import tripService from '../../services/tripService';

export default function BudgetPlanner() {
  const params = useParams();
  const tripId = params.tripId || params.id;
  const navigate = useNavigate();

  // State
  const [budgetData, setBudgetData] = useState(null);
  const [trip, setTrip] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  // Modals & Forms
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [isTargetModalOpen, setIsTargetModalOpen] = useState(false);
  const [deletingExpense, setDeletingExpense] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Filters & Sorting in Ledger
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date-desc'); // 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

  const fetchBudgetData = useCallback(async () => {
    if (!tripId) return;
    try {
      setLoading(true);
      setError('');
      const [budgetRes, tripRes] = await Promise.all([
        budgetService.getBudget(tripId),
        tripService.getTripById(tripId).catch(() => null),
      ]);
      setBudgetData(budgetRes);
      setExpenses(budgetRes.expenses || []);
      if (tripRes) setTrip(tripRes);
    } catch (err) {
      console.error('Error fetching budget data:', err);
      setError(
        err.response?.data?.detail ||
        'Could not load trip budget. It may not exist or you do not have permission.'
      );
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  useEffect(() => {
    fetchBudgetData();
  }, [fetchBudgetData]);

  // Handle Save Expense (Create or Update)
  const handleSaveExpense = async (expensePayload, expenseId) => {
    if (expenseId) {
      // Update existing expense
      await budgetService.updateExpense(expenseId, expensePayload);
      showToast('✓ Expense updated successfully.');
    } else {
      // Create new expense
      await budgetService.createExpense(tripId, expensePayload);
      showToast('✓ Expense recorded successfully.');
    }

    // Refresh authoritative budget data from backend
    const updated = await budgetService.getBudget(tripId);
    setBudgetData(updated);
    setExpenses(updated.expenses || []);
  };

  // Handle Delete Expense
  const handleDeleteExpenseConfirm = async () => {
    if (!deletingExpense) return;
    setIsDeleting(true);
    try {
      await budgetService.deleteExpense(deletingExpense.id);
      showToast('✓ Expense deleted successfully.');
      setDeletingExpense(null);

      // Refresh authoritative budget data from backend
      const updated = await budgetService.getBudget(tripId);
      setBudgetData(updated);
      setExpenses(updated.expenses || []);
    } catch (err) {
      console.error('Error deleting expense:', err);
      alert('Failed to delete expense. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle Update Target Budget
  const handleSaveTargetBudget = async (newTargetBudget) => {
    const updated = await budgetService.updateTargetBudget(tripId, newTargetBudget);
    setBudgetData(updated);
    setExpenses(updated.expenses || []);
    showToast('✓ Target trip budget updated.');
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

  // Filter and Sort Expenses
  const filteredExpenses = expenses
    .filter((exp) => {
      // Category filter
      if (selectedCategoryFilter !== 'ALL') {
        const cat = exp.category || 'Miscellaneous';
        if (cat.toLowerCase() !== selectedCategoryFilter.toLowerCase()) {
          return false;
        }
      }
      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const title = (exp.title || exp.description || '').toLowerCase();
        const notes = (exp.notes || '').toLowerCase();
        const cat = (exp.category || '').toLowerCase();
        return title.includes(q) || notes.includes(q) || cat.includes(q);
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'date-desc') {
        return new Date(b.expense_date || b.date) - new Date(a.expense_date || a.date);
      }
      if (sortBy === 'date-asc') {
        return new Date(a.expense_date || a.date) - new Date(b.expense_date || b.date);
      }
      if (sortBy === 'amount-desc') {
        return Number(b.amount || 0) - Number(a.amount || 0);
      }
      if (sortBy === 'amount-asc') {
        return Number(a.amount || 0) - Number(b.amount || 0);
      }
      return 0;
    });

  return (
    <div style={styles.page} className="budget-planner-page">
      <Navbar />

      <main style={styles.main}>
        <div style={styles.container}>
          {/* Breadcrumb & Navigation Actions */}
          <div style={styles.navRow}>
            <Link to={`/trips/${tripId}`} style={styles.backLink}>
              ← Back to Trip Overview
            </Link>

            <div style={styles.topActions}>
              <button
                type="button"
                onClick={() => navigate(`/itinerary/${tripId}`)}
                style={styles.builderBtn}
              >
                ⚡ Itinerary Builder
              </button>
              <button
                type="button"
                onClick={() => navigate(`/itinerary/${tripId}/view`)}
                style={styles.viewSummaryBtn}
              >
                📋 View Itinerary
              </button>
              <button
                type="button"
                onClick={() => navigate(`/trips/${tripId}/calendar`)}
                style={styles.viewSummaryBtn}
              >
                📅 Calendar
              </button>
            </div>
          </div>

          {toastMessage && <div style={styles.toast} id="budget-toast">{toastMessage}</div>}

          {loading ? (
            <div style={styles.loadingCard}>
              <div style={styles.spinner}>⏳</div>
              <p>Calculating trip budget and category breakdown...</p>
            </div>
          ) : error ? (
            <div style={styles.errorCard}>
              <h3>Unable to Load Budget</h3>
              <p>{error}</p>
              <Link to="/trips" style={styles.primaryBtn}>
                ← Back to My Trips
              </Link>
            </div>
          ) : budgetData ? (
            <>
              {/* Trip Header Banner */}
              <div style={styles.bannerCard}>
                <div style={styles.bannerHeader}>
                  <div style={styles.badgeRow}>
                    <span style={styles.budgetBadge}>BUDGET & COST DASHBOARD</span>
                    <span style={styles.daysBadge}>
                      ⏱️ {budgetData.trip_duration_days} {budgetData.trip_duration_days === 1 ? 'Day' : 'Days'}
                    </span>
                  </div>

                  <h1 style={styles.tripTitle}>{budgetData.trip_title}</h1>

                  {budgetData.start_date && budgetData.end_date && (
                    <div style={styles.dateRow}>
                      📅 {formatDate(budgetData.start_date)} — {formatDate(budgetData.end_date)}
                    </div>
                  )}
                </div>

                <div style={styles.bannerActions}>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingExpense(null);
                      setIsExpenseModalOpen(true);
                    }}
                    style={styles.addExpensePrimaryBtn}
                    id="add-expense-header-btn"
                  >
                    ➕ Record Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsTargetModalOpen(true)}
                    style={styles.setBudgetBtn}
                    id="set-target-budget-header-btn"
                  >
                    🎯 Set Target Budget
                  </button>
                </div>
              </div>

              {/* 1. Key Metrics Summary & Warnings */}
              <BudgetSummary
                budgetData={budgetData}
                onEditTargetBudget={() => setIsTargetModalOpen(true)}
              />

              {/* 2. Visual Chart & Category Distribution */}
              <div style={styles.twoColumnGrid}>
                {/* Visual Chart */}
                <BudgetChart
                  categoryBreakdown={budgetData.category_breakdown}
                  categoryPercentages={budgetData.category_percentages}
                  totalCost={budgetData.total_cost}
                />

                {/* Category Breakdown Cards */}
                <CostBreakdown
                  categoryBreakdown={budgetData.category_breakdown}
                  categoryPercentages={budgetData.category_percentages}
                  totalCost={budgetData.total_cost}
                  selectedCategory={selectedCategoryFilter}
                  onSelectCategory={setSelectedCategoryFilter}
                />
              </div>

              {/* 3. Detailed Expense Ledger */}
              <section style={styles.ledgerSection}>
                <div style={styles.ledgerHeader}>
                  <div>
                    <h2 style={styles.ledgerTitle}>Expense Ledger 💳</h2>
                    <p style={styles.ledgerSubtitle}>
                      Manage and track individual line-item expenses for this trip.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingExpense(null);
                      setIsExpenseModalOpen(true);
                    }}
                    style={styles.addExpenseBtn}
                    id="add-expense-ledger-btn"
                  >
                    ➕ Add Expense
                  </button>
                </div>

                {/* Ledger Toolbar (Search, Filter, Sort) */}
                <div style={styles.toolbarCard}>
                  {/* Category Filter Pills */}
                  <div style={styles.categoryPills}>
                    {['ALL', 'Transport', 'Accommodation', 'Activities', 'Meals', 'Miscellaneous'].map(
                      (cat) => {
                        const isActive = selectedCategoryFilter === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedCategoryFilter(cat)}
                            style={{
                              ...styles.filterPill,
                              backgroundColor: isActive ? '#0F2C59' : '#FFFFFF',
                              color: isActive ? '#FFFFFF' : '#4B5563',
                              borderColor: isActive ? '#0F2C59' : '#D1D5DB',
                            }}
                          >
                            {cat === 'ALL' ? 'All' : `${CATEGORY_CONFIG[cat]?.icon || '•'} ${cat}`}
                          </button>
                        );
                      }
                    )}
                  </div>

                  {/* Search and Sort Row */}
                  <div style={styles.searchSortRow}>
                    <input
                      type="text"
                      placeholder="🔍 Search expenses..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={styles.searchInput}
                      id="expense-search-input"
                    />

                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      style={styles.sortSelect}
                      id="expense-sort-select"
                    >
                      <option value="date-desc">Sort by: Date (Newest first)</option>
                      <option value="date-asc">Sort by: Date (Oldest first)</option>
                      <option value="amount-desc">Sort by: Amount (Highest first)</option>
                      <option value="amount-asc">Sort by: Amount (Lowest first)</option>
                    </select>
                  </div>
                </div>

                {/* Expense List / Table */}
                {filteredExpenses.length === 0 ? (
                  <div style={styles.emptyExpensesCard}>
                    <div style={styles.emptyIcon}>💸</div>
                    <h3 style={styles.emptyTitle}>No expenses found</h3>
                    <p style={styles.emptyText}>
                      {expenses.length === 0
                        ? 'No expenses have been recorded yet. Click "Add Expense" above to start logging your trip costs!'
                        : 'No expenses matched your current search or category filter.'}
                    </p>
                    {expenses.length === 0 ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingExpense(null);
                          setIsExpenseModalOpen(true);
                        }}
                        style={styles.addExpensePrimaryBtn}
                      >
                        ➕ Record First Expense
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategoryFilter('ALL');
                          setSearchQuery('');
                        }}
                        style={styles.clearFiltersBtn}
                      >
                        Clear Filters
                      </button>
                    )}
                  </div>
                ) : (
                  <div style={styles.expensesList} id="expenses-list">
                    {filteredExpenses.map((exp) => {
                      const catConfig = CATEGORY_CONFIG[exp.category] || {
                        icon: '🛍️',
                        color: '#8B5CF6',
                        bgColor: '#F5F3FF',
                      };
                      return (
                        <div key={exp.id} style={styles.expenseItemRow} className="expense-row">
                          {/* Left: Category Icon & Title */}
                          <div style={styles.expenseLeft}>
                            <span
                              style={{
                                ...styles.categoryBadgeIcon,
                                backgroundColor: catConfig.bgColor,
                                color: catConfig.color,
                              }}
                            >
                              {catConfig.icon}
                            </span>
                            <div>
                              <div style={styles.expenseTitle}>
                                {exp.title || exp.description}
                              </div>
                              <div style={styles.expenseMeta}>
                                <span style={styles.categoryLabel}>{exp.category}</span>
                                <span>•</span>
                                <span>📅 {formatDate(exp.expense_date || exp.date)}</span>
                                {exp.notes && (
                                  <>
                                    <span>•</span>
                                    <span style={styles.expenseNotesText} title={exp.notes}>
                                      📝 {exp.notes}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Right: Amount & Actions */}
                          <div style={styles.expenseRight}>
                            <div style={styles.expenseAmount}>
                              ${Number(exp.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </div>

                            <div style={styles.expenseActions}>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingExpense(exp);
                                  setIsExpenseModalOpen(true);
                                }}
                                style={styles.editExpBtn}
                                title="Edit Expense"
                              >
                                ✏️
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingExpense(exp)}
                                style={styles.deleteExpBtn}
                                title="Delete Expense"
                              >
                                🗑️
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </>
          ) : null}
        </div>
      </main>

      {/* Expense Modal (Add / Edit) */}
      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => {
          setIsExpenseModalOpen(false);
          setEditingExpense(null);
        }}
        onSave={handleSaveExpense}
        expense={editingExpense}
        tripStartDate={budgetData?.start_date}
        tripEndDate={budgetData?.end_date}
      />

      {/* Target Budget Modal */}
      <TargetBudgetModal
        isOpen={isTargetModalOpen}
        onClose={() => setIsTargetModalOpen(false)}
        onSave={handleSaveTargetBudget}
        currentTargetBudget={budgetData?.target_budget || 0}
      />

      {/* Delete Expense Confirmation Modal */}
      {deletingExpense && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalCard}>
            <div style={styles.modalIcon}>🗑️</div>
            <h3 style={styles.modalTitle}>Delete Expense</h3>
            <p style={styles.modalText}>
              Are you sure you want to delete <strong>"{deletingExpense.title || deletingExpense.description}"</strong> (${Number(deletingExpense.amount || 0).toFixed(2)})?
            </p>

            <div style={styles.modalActions}>
              <button
                type="button"
                onClick={() => setDeletingExpense(null)}
                style={styles.cancelModalBtn}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteExpenseConfirm}
                style={styles.confirmDeleteModalBtn}
                disabled={isDeleting}
                id="confirm-delete-expense-btn"
              >
                {isDeleting ? 'Deleting...' : 'Delete Expense'}
              </button>
            </div>
          </div>
        </div>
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
  main: {
    padding: '2rem 1.5rem 4rem',
  },
  container: {
    maxWidth: '1100px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.75rem',
  },
  navRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '0.75rem',
  },
  backLink: {
    color: '#00A896',
    textDecoration: 'none',
    fontWeight: 700,
    fontSize: '0.9rem',
  },
  topActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  builderBtn: {
    backgroundColor: '#F86F03',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.55rem 1.15rem',
    fontSize: '0.85rem',
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(248, 111, 3, 0.25)',
  },
  viewSummaryBtn: {
    backgroundColor: '#FFFFFF',
    color: '#0F2C59',
    border: '1px solid #D1D5DB',
    borderRadius: '8px',
    padding: '0.55rem 1.15rem',
    fontSize: '0.85rem',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.05)',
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
    boxShadow: '0 4px 15px rgba(0,0,0,0.04)',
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
    color: '#991B1B',
    boxShadow: '0 4px 15px rgba(0,0,0,0.04)',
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
    marginTop: '1rem',
  },
  bannerCard: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    borderRadius: '16px',
    padding: '2rem 2.25rem',
    boxShadow: '0 8px 24px rgba(15, 44, 89, 0.15)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1.5rem',
  },
  bannerHeader: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
    maxWidth: '650px',
  },
  badgeRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    flexWrap: 'wrap',
  },
  budgetBadge: {
    backgroundColor: '#00A896',
    color: '#FFFFFF',
    fontSize: '0.72rem',
    fontWeight: 800,
    letterSpacing: '0.05em',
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
    fontSize: '0.95rem',
    color: '#E2E8F0',
    fontWeight: 500,
  },
  bannerActions: {
    display: 'flex',
    gap: '0.75rem',
    flexWrap: 'wrap',
  },
  addExpensePrimaryBtn: {
    backgroundColor: '#F86F03',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.7rem 1.4rem',
    fontSize: '0.92rem',
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: '0 2px 10px rgba(248, 111, 3, 0.35)',
  },
  setBudgetBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    color: '#FFFFFF',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '8px',
    padding: '0.7rem 1.25rem',
    fontSize: '0.92rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
  twoColumnGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '1.5rem',
  },
  ledgerSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  ledgerHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: '0.75rem',
  },
  ledgerTitle: {
    fontSize: '1.4rem',
    fontWeight: 800,
    color: '#0F2C59',
    margin: '0 0 0.2rem 0',
  },
  ledgerSubtitle: {
    fontSize: '0.88rem',
    color: '#6B7280',
    margin: 0,
  },
  addExpenseBtn: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.6rem 1.25rem',
    fontSize: '0.88rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
  toolbarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '1rem 1.25rem',
    border: '1px solid #E5E7EB',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
  },
  categoryPills: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  filterPill: {
    padding: '0.35rem 0.85rem',
    borderRadius: '20px',
    border: '1px solid #D1D5DB',
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  },
  searchSortRow: {
    display: 'flex',
    gap: '0.75rem',
    flexWrap: 'wrap',
  },
  searchInput: {
    flex: 1,
    minWidth: '220px',
    padding: '0.55rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid #D1D5DB',
    fontSize: '0.88rem',
    outline: 'none',
  },
  sortSelect: {
    padding: '0.55rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid #D1D5DB',
    fontSize: '0.85rem',
    color: '#374151',
    backgroundColor: '#FFFFFF',
    outline: 'none',
  },
  emptyExpensesCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '14px',
    padding: '3rem 2rem',
    textAlign: 'center',
    border: '1px solid #E5E7EB',
  },
  emptyIcon: {
    fontSize: '2.8rem',
    marginBottom: '0.5rem',
  },
  emptyTitle: {
    fontSize: '1.2rem',
    fontWeight: 700,
    color: '#0F2C59',
    marginBottom: '0.35rem',
  },
  emptyText: {
    fontSize: '0.9rem',
    color: '#6B7280',
    maxWidth: '440px',
    margin: '0 auto 1.25rem',
  },
  clearFiltersBtn: {
    backgroundColor: '#F3F4F6',
    color: '#374151',
    border: '1px solid #D1D5DB',
    borderRadius: '8px',
    padding: '0.5rem 1.2rem',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  expensesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  expenseItemRow: {
    backgroundColor: '#FFFFFF',
    borderRadius: '12px',
    padding: '1rem 1.25rem',
    border: '1px solid #E5E7EB',
    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.02)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
    transition: 'all 0.2s ease',
  },
  expenseLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  categoryBadgeIcon: {
    fontSize: '1.3rem',
    width: '42px',
    height: '42px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  expenseTitle: {
    fontSize: '1rem',
    fontWeight: 700,
    color: '#1F2937',
    marginBottom: '0.2rem',
  },
  expenseMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.8rem',
    color: '#6B7280',
    flexWrap: 'wrap',
  },
  categoryLabel: {
    fontWeight: 700,
    color: '#0F2C59',
  },
  expenseNotesText: {
    fontStyle: 'italic',
    maxWidth: '220px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  expenseRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem',
  },
  expenseAmount: {
    fontSize: '1.25rem',
    fontWeight: 800,
    color: '#0F2C59',
  },
  expenseActions: {
    display: 'flex',
    gap: '0.4rem',
  },
  editExpBtn: {
    backgroundColor: '#F3F4F6',
    border: 'none',
    borderRadius: '6px',
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  deleteExpBtn: {
    backgroundColor: '#FEE2E2',
    border: 'none',
    borderRadius: '6px',
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    fontSize: '0.9rem',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 44, 89, 0.65)',
    backdropFilter: 'blur(3px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 100,
    padding: '1rem',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    padding: '2rem',
    maxWidth: '400px',
    width: '100%',
    textAlign: 'center',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
  },
  modalIcon: {
    fontSize: '2.5rem',
    marginBottom: '0.75rem',
  },
  modalTitle: {
    fontSize: '1.25rem',
    fontWeight: 800,
    color: '#0F2C59',
    margin: '0 0 0.5rem 0',
  },
  modalText: {
    fontSize: '0.9rem',
    color: '#4B5563',
    lineHeight: 1.4,
    marginBottom: '1.5rem',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'center',
    gap: '0.75rem',
  },
  cancelModalBtn: {
    backgroundColor: '#F3F4F6',
    color: '#4B5563',
    border: '1px solid #D1D5DB',
    borderRadius: '8px',
    padding: '0.65rem 1.25rem',
    fontSize: '0.88rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  confirmDeleteModalBtn: {
    backgroundColor: '#DC2626',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '0.65rem 1.25rem',
    fontSize: '0.88rem',
    fontWeight: 700,
    cursor: 'pointer',
  },
};
