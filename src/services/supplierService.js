import apiClient from '../config/apiConfig';

export const supplierService = {
  // Lấy danh sách nhà cung cấp
  async getSuppliers(params = {}) {
    try {
      const response = await apiClient.get('/api/Suppliers', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy danh sách nhà cung cấp' };
    }
  },

  // Lấy chi tiết nhà cung cấp
  async getSupplierById(id) {
    try {
      const response = await apiClient.get(`/api/Suppliers/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy thông tin nhà cung cấp' };
    }
  },

  // Tạo nhà cung cấp mới
  async createSupplier(supplier) {
    try {
      const response = await apiClient.post('/api/Suppliers', supplier);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể tạo nhà cung cấp' };
    }
  },

  // Cập nhật nhà cung cấp
  async updateSupplier(id, supplier) {
    try {
      const response = await apiClient.put(`/api/Suppliers/${id}`, supplier);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể cập nhật nhà cung cấp' };
    }
  },

  // Xóa nhà cung cấp
  async deleteSupplier(id) {
    try {
      const response = await apiClient.delete(`/api/Suppliers/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể xóa nhà cung cấp' };
    }
  },
};


