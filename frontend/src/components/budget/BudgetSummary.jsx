import React from 'react';

export default function BudgetSummary({ total, budget }) {
  return <div className="budget-summary">Total Spent: ${total} / Budget: ${budget}</div>;
}
