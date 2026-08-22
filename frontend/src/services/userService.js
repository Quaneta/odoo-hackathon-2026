import { apiFetch } from './api';

export const userService = {
  async updateProfile(profileData) {
    // TODO: Connect to PUT /api/auth/me/
    return apiFetch('/auth/me/', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  },
};
