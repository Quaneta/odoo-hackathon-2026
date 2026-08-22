import api from './api';

export const cityService = {
  async getDestinations(params = {}) {
    const response = await api.get('/destinations/', { params });
    return response.data;
  },

  async getFeaturedDestinations() {
    const response = await api.get('/destinations/featured/');
    return response.data;
  },
};

export default cityService;
