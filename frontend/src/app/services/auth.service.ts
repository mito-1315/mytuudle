import { api } from './api';

export const authService = {
  async register(formData: any) {
    const { data } = await api.post('/auth/register', formData);
    return data;
  },

  async login(credentials: any) {
    const { data } = await api.post('/auth/login', credentials);
    return data;
  },

  async logout() {
    const { data } = await api.post('/auth/logout');
    return data;
  },
};
