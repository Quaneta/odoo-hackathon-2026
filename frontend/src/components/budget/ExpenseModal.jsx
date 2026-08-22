import React, { useState, useEffect } from 'react';

export default function ExpenseModal({
  isOpen,
  onClose,
  onSave,
  expense = null,
  tripStartDate = null,
  tripEndDate = null,
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Miscellaneous');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isEditing = Boolean(expense && expense.id);

  useEffect(() => {
    if (expense) {
      setTitle(expense.title || expense.description || '');
      setCategory(expense.category || 'Miscellaneous');
      setAmount(expense.amount !== undefined ? String(expense.amount) : '');
      setDate(expense.date || expense.expense_date || '');
      setNotes(expense.notes || '');
    } else {
      setTitle('');
      setCategory('Miscellaneous');
      setAmount('');
      const defaultDate = tripStartDate || new Date().toISOString().split('T')[0];
      setDate(defaultDate);
      setNotes('');
    }
    setError('');
  }, [expense, isOpen, tripStartDate]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please provide an expense title or description.');
      return;
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }

    if (!date) {
      setError('Please select an expense date.');
      return;
    }

    const payload = {
      title: trimmedTitle,
      category,
      amount: numAmount,
      date,
      expense_date: date,
      notes: notes.trim(),
    };

    setSubmitting(true);
    try {
      await onSave(payload, expense?.id);
      onClose();
    } catch (err) {
      console.error('Error saving expense:', err);
      setError(
        err.response?.data?.amount?.[0] ||
        err.response?.data?.title?.[0] ||
        err.response?.data?.detail ||
        'Failed to save expense. Please check your inputs and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()} id="expense-modal">
        <div style={styles.header}>
          <h3 style={styles.title}>
            {isEditing ? '✏️ Edit Expense' : '➕ Record New Expense'}
          </h3>
          <button type="button" onClick={onClose} style={styles.closeBtn}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {error && <div style={styles.errorBox}>{error}</div>}

          <div style={styles.formGroup}>
            <label style={styles.label}>
              Expense Title / Description <span style={styles.req}>*</span>
            </label>
            <input
              id="expense-title-input"
              type="text"
              placeholder="e.g. Flight to Rome, Museum Entry, Dinner"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={styles.input}
              required
              autoFocus
            />
          </div>

          <div style={styles.row}>
            <div style={{ ...styles.formGroup, flex: 1 }}>
              <label style={styles.label}>
                Category <span style={styles.req}>*</span>
              </label>
              <select
                id="expense-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={styles.select}
              >
                <option value="Transport">✈️ Transport</option>
                <option value="Accommodation">🏨 Accommodation</option>
                <option value="Activities">🎯 Activities</option>
                <option value="Meals">🍽️ Meals</option>
                <option value="Miscellaneous">🛍️ Miscellaneous</option>
              </select>
            </div>

            <div style={{ ...styles.formGroup, flex: 1 }}>
              <label style={styles.label}>
                Amount ($) <span style={styles.req}>*</span>
              </label>
              <input
                id="expense-amount-input"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                style={styles.input}
                required
              />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              Date <span style={styles.req}>*</span>
            </label>
            <input
              id="expense-date-input"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={styles.input}
              required
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Notes (Optional)</label>
            <textarea
              id="expense-notes-input"
              placeholder="Add any booking refs, receipt details or memos..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              style={styles.textarea}
              rows={2}
            />
          </div>

          <div style={styles.actions}>
            <button
              type="button"
              onClick={onClose}
              style={styles.cancelBtn}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              id="save-expense-submit-btn"
              type="submit"
              style={styles.saveBtn}
              disabled={submitting}
            >
              {submitting ? 'Saving...' : isEditing ? 'Update Expense' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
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
  modal: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    width: '100%',
    maxWidth: '480px',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1.25rem 1.5rem',
    borderBottom: '1px solid #F3F4F6',
  },
  title: {
    fontSize: '1.15rem',
    fontWeight: 800,
    color: '#0F2C59',
    margin: 0,
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '1.2rem',
    color: '#9CA3AF',
    cursor: 'pointer',
  },
  form: {
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.1rem',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    color: '#991B1B',
    padding: '0.65rem 1rem',
    borderRadius: '8px',
    fontSize: '0.85rem',
    border: '1px solid #FECACA',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  row: {
    display: 'flex',
    gap: '1rem',
  },
  label: {
    fontSize: '0.82rem',
    fontWeight: 700,
    color: '#374151',
  },
  req: {
    color: '#EF4444',
  },
  input: {
    padding: '0.65rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid #D1D5DB',
    fontSize: '0.9rem',
    color: '#1F2937',
    outline: 'none',
  },
  select: {
    padding: '0.65rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid #D1D5DB',
    fontSize: '0.9rem',
    color: '#1F2937',
    backgroundColor: '#FFFFFF',
    outline: 'none',
  },
  textarea: {
    padding: '0.65rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid #D1D5DB',
    fontSize: '0.85rem',
    color: '#1F2937',
    outline: 'none',
    resize: 'vertical',
    fontFamily: 'inherit',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.75rem',
    marginTop: '0.5rem',
  },
  cancelBtn: {
    backgroundColor: '#F3F4F6',
    color: '#4B5563',
    border: '1px solid #D1D5DB',
    padding: '0.65rem 1.25rem',
    borderRadius: '8px',
    fontSize: '0.88rem',
    fontWeight: 600,
    cursor: 'pointer',
  },
  saveBtn: {
    backgroundColor: '#0F2C59',
    color: '#FFFFFF',
    border: 'none',
    padding: '0.65rem 1.35rem',
    borderRadius: '8px',
    fontSize: '0.88rem',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 2px 6px rgba(15, 44, 89, 0.2)',
  },
};
