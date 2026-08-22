import api from './api';

export const itineraryService = {
  async getTripStops(tripId) {
    const response = await api.get(`/trips/${tripId}/stops/`);
    return response.data;
  },

  async createTripStop(tripId, stopData) {
    const response = await api.post(`/trips/${tripId}/stops/`, stopData);
    return response.data;
  },

  async addActivityToStop(tripId, stopId, payload) {
    const response = await api.post(`/trips/${tripId}/stops/${stopId}/activities/`, payload);
    return response.data;
  },

  async removeActivityFromItinerary(itemId) {
    const response = await api.delete(`/itinerary/items/${itemId}/`);
    return response.data;
  },

  async getTripItinerary(tripId) {
    const response = await api.get(`/trips/${tripId}/itinerary/`);
    return response.data;
  },
};

export default itineraryService;
