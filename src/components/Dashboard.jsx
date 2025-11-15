import { useState, useEffect } from 'react'
import './Dashboard.css'
import { statisticsService } from '../services/statisticsService'
import { orderService } from '../services/orderService'
import { inventoryService } from '../services/inventoryService'
import { customerService } from '../services/customerService'
import { showNotification } from './Notification'

function Dashboard() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    productsInStock: 0,
    newCustomers: 0
  })
  const [recentOrders, setRecentOrders] = useState([])
  const [topProducts, setTopProducts] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      // Lấy thống kê hôm nay
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)

      const [statsData, ordersData, inventoryData, customersData] = await Promise.all([
        statisticsService.getStatistics({
          startDate: today.toISOString(),
          endDate: tomorrow.toISOString()
        }),
        orderService.getOrders({
          pageSize: 5,
          sortOrder: 'date_desc'
        }),
        inventoryService.getInventories({ pageSize: 1000 }),
        customerService.getCustomers({ pageSize: 1000 })
      ])

      // Tính tổng số lượng sản phẩm trong kho
      const totalProductsInStock = inventoryData.data?.reduce((sum, inv) => sum + (inv.quantity || 0), 0) || 0

      // Tính số khách hàng mới hôm nay
      const todayCustomers = customersData.data?.filter(c => {
        if (!c.createdAt) return false
        const createdDate = new Date(c.createdAt)
        return createdDate >= today && createdDate < tomorrow
      }).length || 0

      setStats({
        totalRevenue: statsData.totalRevenue || 0,
        totalOrders: statsData.totalOrders || 0,
        productsInStock: totalProductsInStock,
        newCustomers: todayCustomers
      })

      setRecentOrders(ordersData.data || [])
      setTopProducts(statsData.topProducts || [])
    } catch (err) {
      console.error('Error loading dashboard data:', err)
      showNotification('Không thể tải dữ liệu dashboard', 'error')
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    { 
      label: 'Tổng doanh thu hôm nay', 
      value: stats.totalRevenue.toLocaleString('vi-VN') + ' ₫', 
      icon: '💰', 
      color: '#4CAF50' 
    },
    { 
      label: 'Số đơn hàng', 
      value: stats.totalOrders.toString(), 
      icon: '📦', 
      color: '#2196F3' 
    },
    { 
      label: 'Sản phẩm trong kho', 
      value: stats.productsInStock.toString(), 
      icon: '💄', 
      color: '#FF9800' 
    },
    { 
      label: 'Khách hàng mới', 
      value: stats.newCustomers.toString(), 
      icon: '👥', 
      color: '#9C27B0' 
    },
  ]

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      {loading && <div style={{ padding: '20px', textAlign: 'center' }}>Đang tải...</div>}
      <div className="stats-grid">
        {statCards.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-icon" style={{ backgroundColor: stat.color }}>
              {stat.icon}
            </div>
            <div className="stat-content">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="dashboard-content">
        <div className="dashboard-section">
          <h2>Đơn hàng gần đây</h2>
          <div className="recent-orders">
            {recentOrders.length === 0 ? (
              <p>Không có đơn hàng nào</p>
            ) : (
              <table style={{ width: '100%', fontSize: '14px' }}>
                <thead>
                  <tr>
                    <th>Mã đơn</th>
                    <th>Tổng tiền</th>
                    <th>Trạng thái</th>
                    <th>Ngày</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map(order => (
                    <tr key={order.orderId}>
                      <td>#{order.orderId}</td>
                      <td>{order.totalAmount?.toLocaleString('vi-VN')} ₫</td>
                      <td>{order.status === 'paid' ? 'Đã thanh toán' : order.status === 'pending' ? 'Chờ thanh toán' : 'Đã hủy'}</td>
                      <td>{order.orderDate ? new Date(order.orderDate).toLocaleDateString('vi-VN') : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
        <div className="dashboard-section">
          <h2>Sản phẩm bán chạy</h2>
          <div className="top-products">
            {topProducts.length === 0 ? (
              <p>Không có dữ liệu</p>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {topProducts.slice(0, 5).map((product, index) => (
                  <li key={product.productId} style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}>
                    <strong>#{index + 1}</strong> {product.productName} - Đã bán: {product.quantity} - Doanh thu: {product.revenue?.toLocaleString('vi-VN')} ₫
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
