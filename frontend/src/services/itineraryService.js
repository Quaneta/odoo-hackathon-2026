import api from './api';

export const itineraryService = {
  async getTripItinerary(tripId) {
    const response = await api.get(`/trips/${tripId}/itinerary/`);
    return response.data;
  },

  async getItinerary(tripId) {
    return this.getTripItinerary(tripId);
  },

  async getTripStops(tripId) {
    const response = await api.get(`/trips/${tripId}/stops/`);
    return response.data;
  },

  async createTripStop(tripId, stopData) {
    const response = await api.post(`/trips/${tripId}/stops/`, stopData);
    return response.data;
  },

  async updateTripStop(tripId, stopId, stopData) {
    const response = await api.patch(`/trips/${tripId}/stops/${stopId}/`, stopData);
    return response.data;
  },

  async deleteTripStop(tripId, stopId) {
    const response = await api.delete(`/trips/${tripId}/stops/${stopId}/`);
    return response.data;
  },

  async reorderTripStops(tripId, stopIds) {
    const response = await api.post(`/trips/${tripId}/stops/reorder/`, {
      stop_ids: stopIds,
    });
    return response.data;
  },

  async addActivityToStop(tripId, stopId, payload) {
    const response = await api.post(`/trips/${tripId}/stops/${stopId}/activities/`, payload);
    return response.data;
  },

  async updateItineraryItem(itemId, payload) {
    const response = await api.patch(`/itinerary/items/${itemId}/`, payload);
    return response.data;
  },

  async removeActivityFromItinerary(itemId) {
    const response = await api.delete(`/itinerary/items/${itemId}/`);
    return response.data;
  },

  async reorderItineraryItems(itemIds) {
    const response = await api.post('/itinerary/items/reorder/', {
      item_ids: itemIds,
    });
    return response.data;
  },
};

export default itineraryService;
