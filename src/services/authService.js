import apiClient from '../config/apiConfig';

export const authService = {
  // Đăng nhập
  async login(username, password) {
    try {
      const response = await apiClient.post('/api/Account/login', {
        username,
        password,
      });
      
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error) {
      // Log chi tiết lỗi để debug
      console.error('Login error:', error);
      console.error('Error response:', error.response);
      
      // Trả về thông báo lỗi chi tiết từ backend
      if (error.response?.data) {
        const errorData = error.response.data;
        const errorMessage = errorData.message || errorData.error || 'Đăng nhập thất bại';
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
      
      throw { message: 'Đăng nhập thất bại. Vui lòng thử lại.' };
    }
  },

  // Đăng xuất
  async logout() {
    try {
      await apiClient.post('/api/Account/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('isAuthenticated');
      localStorage.removeItem('user');
    }
  },

  // Lấy thông tin user hiện tại
  async getCurrentUser() {
    try {
      const response = await apiClient.get('/api/Account/me');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Không thể lấy thông tin user' };
    }
  },

  // Kiểm tra xem user đã đăng nhập chưa
  isAuthenticated() {
    return !!localStorage.getItem('token');
  },

  // Lấy token
  getToken() {
    return localStorage.getItem('token');
  },

  // Lấy thông tin user từ localStorage
  getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
};

