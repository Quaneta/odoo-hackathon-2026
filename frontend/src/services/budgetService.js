import { apiFetch } from './api';

export const budgetService = {
  async getBudget(tripId) {
    // TODO: Connect to GET /api/trips/:tripId/budget/
    return apiFetch(`/trips/${tripId}/budget/`);
  },
};
