import { apiFetch } from './api';

export const cityService = {
  async getCities(query = '') {
    // TODO: Connect to GET /api/destinations/cities/
    return apiFetch(`/destinations/cities/?search=${encodeURIComponent(query)}`);
  },
};
