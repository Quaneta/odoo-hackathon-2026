import api from './api';

export const authService = {
  // POST /api/auth/signup/
  async signup(userData) {
    const response = await api.post('/auth/signup/', userData);
    return response.data;
  },

  // Alias for signup/register
  async register(userData) {
    return this.signup(userData);
  },

  // POST /api/auth/login/
  async login(credentials) {
    const response = await api.post('/auth/login/', credentials);
    return response.data;
  },

  // GET /api/auth/me/
  async getCurrentUser() {
    const response = await api.get('/auth/me/');
    return response.data;
  },

  // PATCH /api/auth/me/
  async updateProfile(profileData) {
    const response = await api.patch('/auth/me/', profileData);
    return response.data;
  },

  // POST /api/auth/change-password/
  async changePassword(passwordData) {
    const response = await api.post('/auth/change-password/', passwordData);
    return response.data;
  },

  // DELETE /api/auth/delete-account/
  async deleteAccount() {
    const response = await api.delete('/auth/delete-account/').catch(() => api.delete('/auth/me/'));
    return response.data;
  },
};

export default authService;
