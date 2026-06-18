import { api } from './api';

export const userService = {
  async getMe() {
    const { data } = await api.get('/users');
    return data;
  },

  async updateMe(userData: any) {
    const { data } = await api.patch('/users', userData);
    return data;
  },

  async uploadAvatar(file: File) {
    const formData = new FormData();
    formData.append('avatar', file);
    const { data } = await api.post('/users/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  },

  async removeAvatar() {
    const { data } = await api.delete('/users/avatar');
    return data;
  },

  async changePassword(passwordData: any) {
    const { data } = await api.patch('/users/password', passwordData);
    return data;
  },
};
