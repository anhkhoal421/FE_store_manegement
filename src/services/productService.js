import apiClient from '../config/apiConfig';

export const productService = {
  // Lấy danh sách sản phẩm
  async getProducts(params = {}) {
    try {
      const response = await apiClient.get('/api/Products', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy danh sách sản phẩm' };
    }
  },

  // Lấy chi tiết sản phẩm
  async getProductById(id) {
    try {
      const response = await apiClient.get(`/api/Products/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy thông tin sản phẩm' };
    }
  },

  // Tạo sản phẩm mới
  async createProduct(product) {
    try {
      const response = await apiClient.post('/api/Products', product);
      return response.data;
    } catch (error) {
      // Log chi tiết lỗi để debug
      console.error('Error creating product:', error);
      console.error('Error response:', error.response);
      
      // Trả về thông báo lỗi chi tiết từ backend
      if (error.response?.data) {
        const errorData = error.response.data;
        const errorMessage = errorData.message || errorData.error || 'Không thể tạo sản phẩm';
        throw { 
          message: errorMessage,
          error: errorData.error,
          stackTrace: errorData.stackTrace
        };
      }
      
      // Nếu không có response từ server (network error)
      if (error.request) {
        throw { message: 'Không thể kết nối đến server. Vui lòng kiểm tra backend có đang chạy không.' };
      }
      
      throw { message: 'Không thể tạo sản phẩm. Vui lòng thử lại.' };
    }
  },

  // Cập nhật sản phẩm
  async updateProduct(id, product) {
    try {
      const response = await apiClient.put(`/api/Products/${id}`, product);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể cập nhật sản phẩm' };
    }
  },

  // Xóa sản phẩm
  async deleteProduct(id) {
    try {
      const response = await apiClient.delete(`/api/Products/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể xóa sản phẩm' };
    }
  },
};


