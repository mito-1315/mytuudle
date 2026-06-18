import { api } from './api';

export const analyticsService = {
  async getMyAnalytics(range: string = '7d') {
    const { data } = await api.get('/analytics/me', { params: { range } });
    return data;
  },

  async getMyHeatmap() {
    const { data } = await api.get('/analytics/me/heatmap');
    return data;
  },
};
