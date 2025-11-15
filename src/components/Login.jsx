import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Login.css'
import { authService } from '../services/authService'

function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleLogin = async () => {
    // Reset error
    setError('')
    
    // Validate
    if (!username || !password) {
      setError('Vui lòng nhập đầy đủ thông tin')
      return
    }

    setLoading(true)
    
    try {
      // Gọi API đăng nhập
      const response = await authService.login(username, password)
      
      // Kiểm tra response
      if (response && response.token) {
        // Cập nhật authentication state
        onLogin()
        
        // Chuyển hướng đến trang chủ
        navigate('/', { replace: true })
      } else {
        setError('Đăng nhập thất bại. Không nhận được token từ server.')
      }
    } catch (err) {
      // Hiển thị thông báo lỗi
      const errorMessage = err.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin đăng nhập.'
      setError(errorMessage)
      console.error('Login error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    handleLogin()
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <h1>💄 Mỹ Phẩm Store</h1>
          <p>Hệ thống quản lý cửa hàng</p>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Tên đăng nhập</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Nhập tên đăng nhập"
              required
              autoComplete="username"
            />
          </div>
          <div className="form-group">
            <label>Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              required
              autoComplete="current-password"
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <button 
            type="submit" 
            className="login-button" 
            disabled={loading}
          >
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Login
