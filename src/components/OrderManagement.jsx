import { useState, useEffect } from 'react'
import './Management.css'
import { orderService } from '../services/orderService'
import { customerService } from '../services/customerService'
import { showNotification } from './Notification'

function OrderManagement() {
  const [orders, setOrders] = useState([])
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [orderToDelete, setOrderToDelete] = useState(null)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    loadOrders()
  }, [searchTerm, filterStatus])

  const loadData = async () => {
    try {
      await Promise.all([
        loadCustomers(),
        loadOrders()
      ])
    } catch (err) {
      console.error('Error loading data:', err)
    }
  }

  const loadCustomers = async () => {
    try {
      const response = await customerService.getCustomers({ pageSize: 100 })
      setCustomers(response.data || [])
    } catch (err) {
      console.error('Error loading customers:', err)
    }
  }

  const loadOrders = async () => {
    setLoading(true)
    try {
      const params = {
        pageSize: 100
      }
      if (searchTerm) {
        params.searchString = searchTerm
      }
      if (filterStatus !== 'all') {
        params.status = filterStatus
      }
      const response = await orderService.getOrders(params)
      setOrders(response.data || [])
    } catch (err) {
      showNotification('Không thể tải danh sách đơn hàng', 'error')
      console.error('Error loading orders:', err)
    } finally {
      setLoading(false)
    }
  }

  const getCustomerName = (customerId) => {
    if (!customerId) return 'Khách vãng lai'
    const customer = customers.find(c => c.customerId === customerId)
    return customer ? customer.name : 'Không xác định'
  }

  const getUserName = (userId) => {
    // Users sẽ được load từ API nếu cần, tạm thời hiển thị ID
    return userId ? `User #${userId}` : 'N/A'
  }

  const handleView = async (order) => {
    try {
      const orderDetail = await orderService.getOrderById(order.orderId)
      setSelectedOrder(orderDetail)
      setShowModal(true)
    } catch (err) {
      showNotification('Không thể tải chi tiết đơn hàng', 'error')
    }
  }

  const handleDelete = (id) => {
    setOrderToDelete(id)
    setShowDeleteConfirm(true)
  }

  const confirmDelete = async () => {
    if (!orderToDelete) return
    
    try {
      await orderService.deleteOrder(orderToDelete)
      await loadOrders()
      showNotification('Xóa đơn hàng thành công', 'success')
      setShowDeleteConfirm(false)
      setOrderToDelete(null)
    } catch (err) {
      showNotification(err.message || 'Không thể xóa đơn hàng', 'error')
      setShowDeleteConfirm(false)
      setOrderToDelete(null)
    }
  }

  const handleStatusChange = async (id, newStatus) => {
    try {
      const order = orders.find(o => o.orderId === id)
      if (!order) {
        showNotification('Không tìm thấy đơn hàng', 'error')
        return
      }

      // Kiểm tra nếu đơn hàng đã thanh toán
      if (order.status === 'paid' && newStatus !== 'paid') {
        showNotification('Không thể thay đổi trạng thái đơn hàng đã thanh toán', 'warning')
        await loadOrders() // Reload để reset dropdown
        return
      }

      // Chỉ gửi các trường cần thiết, xử lý null/undefined
      const updateData = {
        status: newStatus
      }
      
      // Chỉ thêm customerId nếu có giá trị
      if (order.customerId !== null && order.customerId !== undefined) {
        updateData.customerId = order.customerId
      } else {
        updateData.customerId = null
      }
      
      // Chỉ thêm promoId nếu có giá trị
      if (order.promoId !== null && order.promoId !== undefined) {
        updateData.promoId = order.promoId
      } else {
        updateData.promoId = null
      }
      
      await orderService.updateOrder(id, updateData)
      await loadOrders()
      showNotification('Cập nhật trạng thái đơn hàng thành công', 'success')
    } catch (err) {
      // Kiểm tra nếu lỗi là do đơn hàng đã thanh toán
      if (err.message && err.message.includes('đã thanh toán')) {
        showNotification('Không thể thay đổi trạng thái đơn hàng đã thanh toán', 'warning')
        await loadOrders() // Reload để reset dropdown
      } else {
        showNotification(err.message || 'Không thể cập nhật trạng thái', 'error')
      }
      console.error('Error updating order status:', err)
    }
  }

  return (
    <div className="management-page">
      <div className="page-header">
        <h1>Quản lý đơn hàng</h1>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <input
            type="text"
            placeholder="Tìm kiếm theo tên khách hàng, mã đơn..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-box">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">Tất cả trạng thái</option>
            <option value="pending">Chờ thanh toán</option>
            <option value="paid">Đã thanh toán</option>
            <option value="canceled">Đã hủy</option>
          </select>
        </div>
      </div>

      {loading && <div style={{ padding: '20px', textAlign: 'center' }}>Đang tải...</div>}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Nhân viên</th>
              <th>Tổng tiền</th>
              <th>Giảm giá</th>
              <th>Ngày đặt</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && !loading ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '20px' }}>
                  Không có đơn hàng nào
                </td>
              </tr>
            ) : (
              orders.map(order => (
                <tr key={order.orderId}>
                  <td>#{order.orderId}</td>
                  <td>{getCustomerName(order.customerId)}</td>
                  <td>{getUserName(order.userId)}</td>
                  <td>{order.totalAmount?.toLocaleString('vi-VN')} ₫</td>
                  <td>{order.discountAmount?.toLocaleString('vi-VN') || 0} ₫</td>
                  <td>{order.orderDate ? new Date(order.orderDate).toLocaleDateString('vi-VN') : '-'}</td>
                  <td>
                    {order.status === 'paid' ? (
                      <span className="status-badge paid">Đã thanh toán</span>
                    ) : (
                      <select 
                        value={order.status || 'pending'} 
                        onChange={(e) => handleStatusChange(order.orderId, e.target.value)}
                        className="status-select"
                      >
                        <option value="pending">Chờ thanh toán</option>
                        <option value="paid">Đã thanh toán</option>
                        <option value="canceled">Đã hủy</option>
                      </select>
                    )}
                  </td>
                  <td>
                    <button className="btn-view" onClick={() => handleView(order)}>Xem</button>
                    <button className="btn-delete" onClick={() => handleDelete(order.orderId)}>Xóa</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && selectedOrder && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Chi tiết đơn hàng #{selectedOrder.orderId}</h2>
            <div className="order-details">
              <p><strong>Khách hàng:</strong> {getCustomerName(selectedOrder.customerId)}</p>
              <p><strong>Nhân viên:</strong> {getUserName(selectedOrder.userId)}</p>
              <p><strong>Ngày đặt:</strong> {selectedOrder.orderDate ? new Date(selectedOrder.orderDate).toLocaleDateString('vi-VN') : '-'}</p>
              <p><strong>Tổng tiền:</strong> {selectedOrder.totalAmount?.toLocaleString('vi-VN')} ₫</p>
              <p><strong>Giảm giá:</strong> {selectedOrder.discountAmount?.toLocaleString('vi-VN') || 0} ₫</p>
              <p><strong>Trạng thái:</strong> {
                selectedOrder.status === 'pending' ? 'Chờ thanh toán' : 
                selectedOrder.status === 'paid' ? 'Đã thanh toán' : 
                'Đã hủy'
              }</p>
              {selectedOrder.orderItems && selectedOrder.orderItems.length > 0 && (
                <div style={{ marginTop: '20px' }}>
                  <strong>Sản phẩm:</strong>
                  <ul>
                    {selectedOrder.orderItems.map((item, idx) => (
                      <li key={idx}>
                        {item.product?.productName || 'N/A'} - SL: {item.quantity} - Giá: {item.price?.toLocaleString('vi-VN')} ₫
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Đóng</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal xác nhận xóa */}
      {showDeleteConfirm && (
        <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Xác nhận xóa đơn hàng</h2>
            <p>Bạn có chắc chắn muốn xóa đơn hàng này? Hành động này không thể hoàn tác.</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => {
                setShowDeleteConfirm(false)
                setOrderToDelete(null)
              }}>
                Hủy
              </button>
              <button className="btn-delete" onClick={confirmDelete}>
                Xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default OrderManagement
