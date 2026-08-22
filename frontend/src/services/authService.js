import { apiFetch } from './api';

export const authService = {
  async login(credentials) {
    // TODO: Connect to POST /api/auth/login/
    return apiFetch('/auth/login/', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  async register(userData) {
    // TODO: Connect to POST /api/auth/register/
    return apiFetch('/auth/register/', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  async getCurrentUser() {
    // TODO: Connect to GET /api/auth/me/
    return apiFetch('/auth/me/');
  },
};
