import api from './api';

export const shareService = {
  /**
   * Generates or enables public sharing link for a trip (Owner only).
   */
  async generateShareLink(tripId) {
    const response = await api.post(`/trips/${tripId}/share/`);
    return response.data;
  },

  /**
   * Fetches current share link status for a trip (Owner only).
   */
  async getShareLink(tripId) {
    const response = await api.get(`/trips/${tripId}/share/`);
    return response.data;
  },

  /**
   * Revokes public share link for a trip (Owner only).
   */
  async revokeShareLink(tripId) {
    const response = await api.delete(`/trips/${tripId}/share/`);
    return response.data;
  },

  /**
   * Fetches public read-only itinerary by share token (Unauthenticated public).
   */
  async getPublicTrip(shareToken) {
    const response = await api.get(`/sharing/trips/${shareToken}/`);
    return response.data;
  },

  /**
   * Clones a shared trip to the current authenticated user's account.
   */
  async copySharedTrip(shareToken) {
    const response = await api.post(`/sharing/trips/${shareToken}/copy/`);
    return response.data;
  },
};

export default shareService;
