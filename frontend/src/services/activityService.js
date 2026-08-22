import api from './api';

export const activityService = {
  async getActivities(params = {}) {
    const response = await api.get('/activities/', { params });
    return response.data;
  },

  async getActivityById(id) {
    const response = await api.get(`/activities/${id}/`);
    return response.data;
  },
};

export default activityService;
