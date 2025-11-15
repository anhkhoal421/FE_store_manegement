import apiClient from '../config/apiConfig';

export const orderService = {
  // Lấy danh sách đơn hàng
  async getOrders(params = {}) {
    try {
      const response = await apiClient.get('/api/Orders', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy danh sách đơn hàng' };
    }
  },

  // Lấy chi tiết đơn hàng
  async getOrderById(id) {
    try {
      const response = await apiClient.get(`/api/Orders/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy thông tin đơn hàng' };
    }
  },

  // Tạo đơn hàng mới
  async createOrder(order) {
    try {
      const response = await apiClient.post('/api/Orders', order);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể tạo đơn hàng' };
    }
  },

  // Cập nhật đơn hàng
  async updateOrder(id, order) {
    try {
      // Đảm bảo dữ liệu đúng format
      const orderData = {
        customerId: order.customerId !== undefined ? order.customerId : null,
        promoId: order.promoId !== undefined ? order.promoId : null,
        status: order.status || 'pending'
      }
      const response = await apiClient.put(`/api/Orders/${id}`, orderData);
      return response.data;
    } catch (error) {
      // Log chi tiết lỗi để debug
      console.error('Error updating order:', error);
      console.error('Error response:', error.response);
      
      // Trả về thông báo lỗi chi tiết từ backend
      if (error.response?.data) {
        const errorData = error.response.data;
        // Xử lý validation errors
        if (errorData.errors) {
          const validationErrors = Object.values(errorData.errors).flat().join(', ');
          throw { 
            message: validationErrors || errorData.message || 'Lỗi validation',
            errors: errorData.errors
          };
        }
        const errorMessage = errorData.message || errorData.error || 'Không thể cập nhật đơn hàng';
        throw { 
          message: errorMessage,
          error: errorData.error,
          status: error.response.status
        };
      }
      
      // Nếu không có response từ server (network error)
      if (error.request) {
        throw { message: 'Không thể kết nối đến server. Vui lòng kiểm tra backend có đang chạy không.' };
      }
      
      throw { message: 'Không thể cập nhật đơn hàng. Vui lòng thử lại.' };
    }
  },

  // Xóa đơn hàng
  async deleteOrder(id) {
    try {
      const response = await apiClient.delete(`/api/Orders/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể xóa đơn hàng' };
    }
  },
};


