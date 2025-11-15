import apiClient from '../config/apiConfig';

export const customerService = {
  // Lấy danh sách khách hàng
  async getCustomers(params = {}) {
    try {
      const response = await apiClient.get('/api/Customers', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy danh sách khách hàng' };
    }
  },

  // Lấy chi tiết khách hàng
  async getCustomerById(id) {
    try {
      const response = await apiClient.get(`/api/Customers/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy thông tin khách hàng' };
    }
  },

  // Tạo khách hàng mới
  async createCustomer(customer) {
    try {
      const response = await apiClient.post('/api/Customers', customer);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể tạo khách hàng' };
    }
  },

  // Cập nhật khách hàng
  async updateCustomer(id, customer) {
    try {
      const response = await apiClient.put(`/api/Customers/${id}`, customer);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể cập nhật khách hàng' };
    }
  },

  // Xóa khách hàng
  async deleteCustomer(id) {
    try {
      const response = await apiClient.delete(`/api/Customers/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể xóa khách hàng' };
    }
  },
};


