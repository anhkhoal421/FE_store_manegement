import apiClient from '../config/apiConfig';

export const inventoryService = {
  // Lấy danh sách tồn kho
  async getInventories(params = {}) {
    try {
      const response = await apiClient.get('/api/Inventory', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy danh sách tồn kho' };
    }
  },

  // Lấy chi tiết tồn kho
  async getInventoryById(id) {
    try {
      const response = await apiClient.get(`/api/Inventory/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy thông tin tồn kho' };
    }
  },

  // Cập nhật tồn kho
  async updateInventory(id, inventory) {
    try {
      const response = await apiClient.put(`/api/Inventory/${id}`, inventory);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể cập nhật tồn kho' };
    }
  },
};

