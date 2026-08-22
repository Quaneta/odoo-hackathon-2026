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
};

export default authService;
