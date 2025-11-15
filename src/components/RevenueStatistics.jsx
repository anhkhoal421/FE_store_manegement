import { useState, useEffect } from 'react'
import './RevenueStatistics.css'
import { statisticsService } from '../services/statisticsService'
import { showNotification } from './Notification'

function RevenueStatistics() {
  const [filterPeriod, setFilterPeriod] = useState('today')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    paidOrders: 0,
    topProducts: [],
    revenueByMethod: [],
    dailyRevenue: []
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadStatistics()
  }, [filterPeriod, startDate, endDate])

  const getDateRange = () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    if (startDate && endDate) {
      return {
        start: new Date(startDate),
        end: new Date(endDate)
      }
    }

    switch (filterPeriod) {
      case 'today':
        return { start: today, end: tomorrow }
      case 'week':
        const weekStart = new Date(today)
        weekStart.setDate(weekStart.getDate() - weekStart.getDay())
        return { start: weekStart, end: tomorrow }
      case 'month':
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1)
        return { start: monthStart, end: tomorrow }
      default:
        return { start: today, end: tomorrow }
    }
  }

  const loadStatistics = async () => {
    setLoading(true)
    try {
      const dateRange = getDateRange()
      const response = await statisticsService.getStatistics({
        startDate: dateRange.start.toISOString(),
        endDate: dateRange.end.toISOString()
      })

      setStats({
        totalRevenue: response.totalRevenue || 0,
        totalOrders: response.totalOrders || 0,
        paidOrders: response.paidOrders || 0,
        topProducts: response.topProducts || [],
        revenueByMethod: response.revenueByMethod || [],
        dailyRevenue: response.dailyRevenue || []
      })
    } catch (err) {
      console.error('Error loading statistics:', err)
      showNotification('Không thể tải dữ liệu thống kê', 'error')
    } finally {
      setLoading(false)
    }
  }

  const avgOrder = stats.totalOrders > 0 ? stats.totalRevenue / stats.totalOrders : 0
  const topProduct = stats.topProducts.length > 0 ? stats.topProducts[0].productName : 'N/A'

  // Tính tổng doanh thu theo phương thức
  const totalRevenueByMethod = stats.revenueByMethod.reduce((sum, item) => sum + (item.revenue || 0), 0)

  return (
    <div className="revenue-statistics-page">
      <div className="page-header">
        <h1>Thống kê doanh thu</h1>
        <div className="period-selector">
          <button 
            className={filterPeriod === 'today' ? 'active' : ''} 
            onClick={() => setFilterPeriod('today')}
          >
            Hôm nay
          </button>
          <button 
            className={filterPeriod === 'week' ? 'active' : ''} 
            onClick={() => setFilterPeriod('week')}
          >
            Tuần này
          </button>
          <button 
            className={filterPeriod === 'month' ? 'active' : ''} 
            onClick={() => setFilterPeriod('month')}
          >
            Tháng này
          </button>
          <div className="custom-date">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              placeholder="Từ ngày"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              placeholder="Đến ngày"
            />
          </div>
        </div>
      </div>

      {loading && <div style={{ padding: '20px', textAlign: 'center' }}>Đang tải...</div>}

      <div className="stats-overview">
        <div className="stat-card">
          <div className="stat-icon revenue">💰</div>
          <div className="stat-info">
            <div className="stat-label">Tổng doanh thu</div>
            <div className="stat-value">{stats.totalRevenue.toLocaleString('vi-VN')} ₫</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orders">📦</div>
          <div className="stat-info">
            <div className="stat-label">Số đơn hàng</div>
            <div className="stat-value">{stats.totalOrders}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon avg">📊</div>
          <div className="stat-info">
            <div className="stat-label">Đơn hàng trung bình</div>
            <div className="stat-value">{avgOrder.toLocaleString('vi-VN')} ₫</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon product">⭐</div>
          <div className="stat-info">
            <div className="stat-label">Sản phẩm bán chạy</div>
            <div className="stat-value">{topProduct}</div>
          </div>
        </div>
      </div>

      <div className="charts-section">
        <div className="chart-card">
          <h2>Doanh thu theo phương thức thanh toán</h2>
          <div className="category-chart">
            {stats.revenueByMethod.length === 0 ? (
              <p>Không có dữ liệu</p>
            ) : (
              stats.revenueByMethod.map((item, index) => {
                const percentage = totalRevenueByMethod > 0 ? (item.revenue / totalRevenueByMethod) * 100 : 0
                const methodName = item.method === 'cash' ? 'Tiền mặt' : 
                                 item.method === 'card' ? 'Thẻ' : 
                                 item.method === 'bank_transfer' ? 'Chuyển khoản' : 
                                 item.method === 'e-wallet' ? 'Ví điện tử' : item.method
                return (
                  <div key={index} className="category-item">
                    <div className="category-header">
                      <span>{methodName}</span>
                      <span>{item.revenue?.toLocaleString('vi-VN')} ₫ ({percentage.toFixed(1)}%)</span>
                    </div>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        <div className="chart-card">
          <h2>Top sản phẩm bán chạy</h2>
          <div className="top-products-list">
            {stats.topProducts.length === 0 ? (
              <p>Không có dữ liệu</p>
            ) : (
              stats.topProducts.slice(0, 10).map((product, index) => (
                <div key={product.productId} className="product-stat-item">
                  <div className="product-rank">#{index + 1}</div>
                  <div className="product-info">
                    <div className="product-name">{product.productName}</div>
                    <div className="product-details">
                      <span>Đã bán: {product.quantity}</span>
                      <span>Doanh thu: {product.revenue?.toLocaleString('vi-VN')} ₫</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default RevenueStatistics
