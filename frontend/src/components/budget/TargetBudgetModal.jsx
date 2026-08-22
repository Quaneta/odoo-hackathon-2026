import React, { useState, useEffect } from 'react';

export default function TargetBudgetModal({
  isOpen,
  onClose,
  onSave,
  currentTargetBudget = 0,
}) {
  const [targetBudget, setTargetBudget] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setTargetBudget(currentTargetBudget ? String(currentTargetBudget) : '');
    setError('');
  }, [currentTargetBudget, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const num = parseFloat(targetBudget);
    if (isNaN(num) || num < 0) {
      setError('Please enter a valid positive target budget.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave(num);
      onClose();
    } catch (err) {
      console.error('Error updating target budget:', err);
      setError(
        err.response?.data?.target_budget?.[0] ||
        'Failed to update target budget. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()} id="target-budget-modal">
        <div style={styles.header}>
          <h3 style={styles.title}>🎯 Set Target Trip Budget</h3>
          <button type="button" onClick={onClose} style={styles.closeBtn}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {error && <div style={styles.errorBox}>{error}</div>}

          <p style={styles.hint}>
            Define your overall trip spending limit. The budget planner will track remaining balance and alert you if expenses exceed this limit.
          </p>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              Target Budget Limit ($) <span style={styles.req}>*</span>
            </label>
            <input
              id="target-budget-input"
              type="number"
              step="0.01"
              min="0"
              placeholder="e.g. 40000"
              value={targetBudget}
              onChange={(e) => setTargetBudget(e.target.value)}
              style={styles.input}
              required
              autoFocus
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
              id="save-target-budget-submit-btn"
              type="submit"
              style={styles.saveBtn}
              disabled={submitting}
            >
              {submitting ? 'Saving...' : 'Save Target Limit'}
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
    maxWidth: '440px',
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
  hint: {
    fontSize: '0.85rem',
    color: '#6B7280',
    lineHeight: 1.4,
    margin: 0,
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
  label: {
    fontSize: '0.82rem',
    fontWeight: 700,
    color: '#374151',
  },
  req: {
    color: '#EF4444',
  },
  input: {
    padding: '0.75rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid #D1D5DB',
    fontSize: '1.1rem',
    fontWeight: 700,
    color: '#0F2C59',
    outline: 'none',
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
