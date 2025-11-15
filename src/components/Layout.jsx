import { Outlet, Link, useLocation } from 'react-router-dom'
import { authService } from '../services/authService'
import NotificationContainer from './Notification'
import './Layout.css'

function Layout({ onLogout }) {
  const location = useLocation()
  
  // Lấy thông tin user hiện tại
  const currentUser = authService.getUser()
  const isAdmin = currentUser?.role === 'admin'

  const menuItems = [
    { path: '/', label: 'Dashboard', icon: '📊' },
    { path: '/customers', label: 'Quản lý khách hàng', icon: '👥' },
    { path: '/products', label: 'Quản lý sản phẩm', icon: '💄' },
    { path: '/categories', label: 'Quản lý danh mục', icon: '📁' },
    { path: '/discounts', label: 'Quản lý mã giảm giá', icon: '🎫' },
    { path: '/shopping', label: 'Mua hàng', icon: '🛒' },
    { path: '/counter-payment', label: 'Thanh toán tại quầy', icon: '💳' },
    { path: '/orders', label: 'Quản lý đơn hàng', icon: '📦' },
    { path: '/inventory', label: 'Quản lý kho hàng', icon: '📦' },
    { path: '/suppliers', label: 'Quản lý nhà cung cấp', icon: '🏢' },
    { path: '/employees', label: 'Quản lý nhân viên', icon: '👤', adminOnly: true },
    { path: '/revenue', label: 'Thống kê doanh thu', icon: '💰' },
  ].filter(item => !item.adminOnly || isAdmin) // Lọc menu chỉ dành cho admin

  return (
    <div className="layout">
      <NotificationContainer />
      <aside className="sidebar">
        <div className="sidebar-header">
          <h2>💄 Mỹ Phẩm Store</h2>
        </div>
        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button onClick={onLogout} className="logout-btn">
            🚪 Đăng xuất
          </button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout

