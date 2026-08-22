import { apiFetch } from './api';

export const itineraryService = {
  async getItinerary(tripId) {
    // TODO: Connect to GET /api/trips/:tripId/itinerary/
    return apiFetch(`/trips/${tripId}/itinerary/`);
  },
};
