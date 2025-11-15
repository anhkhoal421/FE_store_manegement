import apiClient from '../config/apiConfig';

export const promotionService = {
  // Lấy danh sách mã giảm giá
  async getPromotions(params = {}) {
    try {
      const response = await apiClient.get('/api/Promotions', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy danh sách mã giảm giá' };
    }
  },

  // Lấy chi tiết mã giảm giá
  async getPromotionById(id) {
    try {
      const response = await apiClient.get(`/api/Promotions/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy thông tin mã giảm giá' };
    }
  },

  // Tạo mã giảm giá mới
  async createPromotion(promotion) {
    try {
      const response = await apiClient.post('/api/Promotions', promotion);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể tạo mã giảm giá' };
    }
  },

  // Cập nhật mã giảm giá
  async updatePromotion(id, promotion) {
    try {
      const response = await apiClient.put(`/api/Promotions/${id}`, promotion);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể cập nhật mã giảm giá' };
    }
  },

  // Xóa mã giảm giá
  async deletePromotion(id) {
    try {
      const response = await apiClient.delete(`/api/Promotions/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể xóa mã giảm giá' };
    }
  },
};

