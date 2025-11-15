import apiClient from '../config/apiConfig';

export const statisticsService = {
  // Lấy thống kê
  async getStatistics(params = {}) {
    try {
      const response = await apiClient.get('/api/Statistics', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy thống kê' };
    }
  },
};

