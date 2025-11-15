import apiClient from '../config/apiConfig';

export const categoryService = {
  // Lấy danh sách danh mục
  async getCategories(params = {}) {
    try {
      const response = await apiClient.get('/api/Categories', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy danh sách danh mục' };
    }
  },

  // Lấy chi tiết danh mục
  async getCategoryById(id) {
    try {
      const response = await apiClient.get(`/api/Categories/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy thông tin danh mục' };
    }
  },

  // Tạo danh mục mới
  async createCategory(category) {
    try {
      const response = await apiClient.post('/api/Categories', category);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể tạo danh mục' };
    }
  },

  // Cập nhật danh mục
  async updateCategory(id, category) {
    try {
      const response = await apiClient.put(`/api/Categories/${id}`, category);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể cập nhật danh mục' };
    }
  },

  // Xóa danh mục
  async deleteCategory(id) {
    try {
      const response = await apiClient.delete(`/api/Categories/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể xóa danh mục' };
    }
  },
};


