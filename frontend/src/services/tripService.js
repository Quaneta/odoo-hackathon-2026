import { apiFetch } from './api';

export const tripService = {
  async getTrips() {
    // TODO: Connect to GET /api/trips/
    return apiFetch('/trips/');
  },

  async createTrip(tripData) {
    // TODO: Connect to POST /api/trips/
    return apiFetch('/trips/', {
      method: 'POST',
      body: JSON.stringify(tripData),
    });
  },

  async getTripById(id) {
    // TODO: Connect to GET /api/trips/:id/
    return apiFetch(`/trips/${id}/`);
  },
};
