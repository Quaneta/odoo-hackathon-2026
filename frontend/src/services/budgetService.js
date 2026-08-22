import api from './api';

export const budgetService = {
  async getBudget(tripId) {
    const response = await api.get(`/trips/${tripId}/budget/`);
    return response.data;
  },

  async updateTargetBudget(tripId, targetBudget) {
    const response = await api.patch(`/trips/${tripId}/budget/`, {
      target_budget: targetBudget,
    });
    return response.data;
  },

  async getExpenses(tripId, category = null) {
    const params = category && category !== 'ALL' ? { category } : {};
    const response = await api.get(`/trips/${tripId}/expenses/`, { params });
    return response.data;
  },

  async createExpense(tripId, expenseData) {
    const response = await api.post(`/trips/${tripId}/expenses/`, expenseData);
    return response.data;
  },

  async updateExpense(expenseId, expenseData) {
    const response = await api.patch(`/budget/expenses/${expenseId}/`, expenseData);
    return response.data;
  },

  async deleteExpense(expenseId) {
    const response = await api.delete(`/budget/expenses/${expenseId}/`);
    return response.data;
  },
};

export default budgetService;
