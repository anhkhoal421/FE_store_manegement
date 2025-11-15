import apiClient from '../config/apiConfig';

export const paymentService = {
  // Lấy danh sách thanh toán
  async getPayments(params = {}) {
    try {
      const response = await apiClient.get('/api/Payments', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy danh sách thanh toán' };
    }
  },

  // Lấy chi tiết thanh toán
  async getPaymentById(id) {
    try {
      const response = await apiClient.get(`/api/Payments/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy thông tin thanh toán' };
    }
  },

  // Tạo thanh toán mới
  async createPayment(payment) {
    try {
      // Đảm bảo dữ liệu đúng format
      const paymentData = {
        orderId: payment.orderId,
        amount: payment.amount,
        paymentMethod: payment.paymentMethod || 'cash'
      }
      const response = await apiClient.post('/api/Payments', paymentData);
      return response.data;
    } catch (error) {
      // Log chi tiết lỗi để debug
      console.error('Error creating payment:', error);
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
        const errorMessage = errorData.message || errorData.error || 'Không thể tạo thanh toán';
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
      
      throw { message: 'Không thể tạo thanh toán. Vui lòng thử lại.' };
    }
  },

  // Cập nhật thanh toán
  async updatePayment(id, payment) {
    try {
      const response = await apiClient.put(`/api/Payments/${id}`, payment);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể cập nhật thanh toán' };
    }
  },

  // Xóa thanh toán
  async deletePayment(id) {
    try {
      const response = await apiClient.delete(`/api/Payments/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể xóa thanh toán' };
    }
  },
};

