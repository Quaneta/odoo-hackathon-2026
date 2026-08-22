import { apiFetch } from './api';

export const activityService = {
  async getActivities(cityId) {
    // TODO: Connect to GET /api/activities/?city=${cityId}
    return apiFetch(`/activities/?city=${cityId}`);
  },
};
