import apiClient from '../config/apiConfig';

export const userService = {
  // Lấy danh sách người dùng
  async getUsers(params = {}) {
    try {
      const response = await apiClient.get('/api/Users', { params });
      return response.data;
    } catch (error) {
      // Log chi tiết lỗi để debug
      console.error('Error getting users:', error);
      console.error('Error response:', error.response);
      
      // Trả về thông báo lỗi chi tiết từ backend
      if (error.response) {
        const status = error.response.status;
        const errorData = error.response.data || {};
        
        // Xử lý lỗi 403 (Forbidden) - không có quyền
        if (status === 403) {
          throw { 
            message: 'Bạn không có quyền truy cập. Chỉ quản trị viên mới có thể quản lý nhân viên.',
            error: 'Forbidden',
            status: 403
          };
        }
        
        const errorMessage = errorData.message || errorData.error || 'Không thể lấy danh sách người dùng';
        throw { 
          message: errorMessage,
          error: errorData.error,
          status: status
        };
      }
      
      // Nếu không có response từ server (network error)
      if (error.request) {
        throw { message: 'Không thể kết nối đến server. Vui lòng kiểm tra backend có đang chạy không.', status: 0 };
      }
      
      throw { message: 'Không thể lấy danh sách người dùng. Vui lòng thử lại.', status: error.response?.status };
    }
  },

  // Lấy chi tiết người dùng
  async getUserById(id) {
    try {
      const response = await apiClient.get(`/api/Users/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy thông tin người dùng' };
    }
  },

  // Tạo người dùng mới
  async createUser(user) {
    try {
      const response = await apiClient.post('/api/Users', user);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể tạo người dùng' };
    }
  },

  // Cập nhật người dùng
  async updateUser(id, user) {
    try {
      const response = await apiClient.put(`/api/Users/${id}`, user);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể cập nhật người dùng' };
    }
  },

  // Xóa người dùng
  async deleteUser(id) {
    try {
      const response = await apiClient.delete(`/api/Users/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể xóa người dùng' };
    }
  },
};

