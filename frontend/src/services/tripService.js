import api from './api';

export const tripService = {
  async getTrips(params = {}) {
    const response = await api.get('/trips/', { params });
    return response.data;
  },

  async getTripSummary() {
    const response = await api.get('/trips/summary/');
    return response.data;
  },

  async getTripById(id) {
    const response = await api.get(`/trips/${id}/`);
    return response.data;
  },

  async createTrip(tripData) {
    const response = await api.post('/trips/', tripData);
    return response.data;
  },

  async updateTrip(id, tripData) {
    const response = await api.patch(`/trips/${id}/`, tripData);
    return response.data;
  },

  async deleteTrip(id) {
    const response = await api.delete(`/trips/${id}/`);
    return response.data;
  },
};

export default tripService;
