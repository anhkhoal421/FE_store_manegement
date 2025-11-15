import { useState, useEffect } from 'react'
import './CounterPayment.css'
import { paymentService } from '../services/paymentService'
import { orderService } from '../services/orderService'
import { showNotification } from './Notification'

function CounterPayment() {
  const [payments, setPayments] = useState([])
  const [pendingOrders, setPendingOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterMethod, setFilterMethod] = useState('all')
  const [filterDate, setFilterDate] = useState('')
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showPaymentHistoryModal, setShowPaymentHistoryModal] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [selectedPayment, setSelectedPayment] = useState(null)
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    paymentMethod: 'cash'
  })
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [paymentToDelete, setPaymentToDelete] = useState(null)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    loadPayments()
  }, [searchTerm, filterMethod, filterDate])

  const loadData = async () => {
    await Promise.all([
      loadPayments(),
      loadPendingOrders()
    ])
  }

  const loadPendingOrders = async () => {
    try {
      const response = await orderService.getOrders({ 
        status: 'pending',
        pageSize: 100 
      })
      setPendingOrders(response.data || [])
    } catch (err) {
      console.error('Error loading pending orders:', err)
    }
  }

  const loadPayments = async () => {
    setLoading(true)
    try {
      const params = {
        pageSize: 100
      }
      if (searchTerm) {
        params.searchString = searchTerm
      }
      if (filterMethod !== 'all') {
        params.paymentMethod = filterMethod
      }
      if (filterDate) {
        params.startDate = filterDate
        params.endDate = filterDate
      }
      const response = await paymentService.getPayments(params)
      setPayments(response.data || [])
      setError('')
    } catch (err) {
      setError('Không thể tải danh sách thanh toán')
      showNotification('Không thể tải danh sách thanh toán', 'error')
      console.error('Error loading payments:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePayment = async (order) => {
    // Load lại order với payments để có dữ liệu chính xác
    try {
      const orderDetail = await orderService.getOrderById(order.orderId)
      setSelectedOrder(orderDetail)
      const paidAmount = orderDetail.payments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0
      const remainingAmount = (orderDetail.totalAmount || 0) - paidAmount
      setPaymentForm({
        amount: remainingAmount > 0 ? remainingAmount : orderDetail.totalAmount || '',
        paymentMethod: 'cash'
      })
      setShowPaymentModal(true)
    } catch (err) {
      showNotification('Không thể tải thông tin đơn hàng', 'error')
    }
  }

  const handleSubmitPayment = async () => {
    if (!selectedOrder) return

    const amount = parseFloat(paymentForm.amount)
    if (!amount || amount <= 0) {
      showNotification('Vui lòng nhập số tiền hợp lệ', 'warning')
      return
    }

    // Tính số tiền đã thanh toán
    const paidAmount = selectedOrder.payments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0
    const remainingAmount = (selectedOrder.totalAmount || 0) - paidAmount

    if (amount > remainingAmount) {
      showNotification(`Số tiền thanh toán không được vượt quá số tiền còn lại: ${remainingAmount.toLocaleString('vi-VN')} ₫`, 'warning')
      return
    }

    try {
      await paymentService.createPayment({
        orderId: selectedOrder.orderId,
        amount: amount,
        paymentMethod: paymentForm.paymentMethod
      })
      
      showNotification('Thanh toán thành công!', 'success')
      setShowPaymentModal(false)
      setSelectedOrder(null)
      await loadData()
    } catch (err) {
      showNotification(err.message || 'Không thể tạo thanh toán', 'error')
      console.error('Error creating payment:', err)
    }
  }

  const handleView = async (payment) => {
    try {
      const paymentDetail = await paymentService.getPaymentById(payment.paymentId)
      setSelectedPayment(paymentDetail)
      setShowPaymentHistoryModal(true)
    } catch (err) {
      showNotification('Không thể tải chi tiết thanh toán', 'error')
    }
  }

  const handleViewOrderPayments = async (order) => {
    try {
      const orderDetail = await orderService.getOrderById(order.orderId)
      setSelectedOrder(orderDetail)
      setShowPaymentHistoryModal(true)
    } catch (err) {
      showNotification('Không thể tải thông tin đơn hàng', 'error')
    }
  }

  const handleDelete = (id) => {
    setPaymentToDelete(id)
    setShowDeleteConfirm(true)
  }

  const confirmDelete = async () => {
    if (!paymentToDelete) return
    
    try {
      await paymentService.deletePayment(paymentToDelete)
      showNotification('Xóa thanh toán thành công', 'success')
      setShowDeleteConfirm(false)
      setPaymentToDelete(null)
      await loadData()
    } catch (err) {
      showNotification(err.message || 'Không thể xóa thanh toán', 'error')
      setShowDeleteConfirm(false)
      setPaymentToDelete(null)
    }
  }

  const getPaymentMethodName = (method) => {
    const methods = {
      'cash': 'Tiền mặt',
      'card': 'Thẻ',
      'bank_transfer': 'Chuyển khoản',
      'e-wallet': 'Ví điện tử'
    }
    return methods[method] || method
  }

  const getRemainingAmount = (order) => {
    const paidAmount = order.payments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0
    return (order.totalAmount || 0) - paidAmount
  }

  const totalRevenue = payments.reduce((sum, payment) => sum + (payment.amount || 0), 0)

  return (
    <div className="counter-payment-page">
      <div className="page-header">
        <h1>Thanh toán tại quầy</h1>
        <div className="revenue-summary">
          <span>Tổng doanh thu: <strong>{totalRevenue.toLocaleString('vi-VN')} ₫</strong></span>
        </div>
      </div>

      {error && <div className="error-message" style={{ margin: '10px 0', padding: '10px', background: '#fee', color: '#c33' }}>{error}</div>}

      {/* Tab hoặc Section cho đơn hàng chưa thanh toán */}
      <div style={{ marginBottom: '30px' }}>
        <h2>Đơn hàng chưa thanh toán</h2>
        {pendingOrders.length === 0 ? (
          <p style={{ padding: '20px', textAlign: 'center', color: '#666' }}>Không có đơn hàng nào chờ thanh toán</p>
        ) : (
          <div className="table-container" style={{ marginTop: '10px' }}>
            <table>
              <thead>
                <tr>
                  <th>Mã đơn</th>
                  <th>Khách hàng</th>
                  <th>Tổng tiền</th>
                  <th>Đã thanh toán</th>
                  <th>Còn lại</th>
                  <th>Ngày đặt</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {pendingOrders.map(order => {
                  const paidAmount = order.payments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0
                  const remaining = getRemainingAmount(order)
                  return (
                    <tr key={order.orderId}>
                      <td>#{order.orderId}</td>
                      <td>{order.customer?.name || 'Khách vãng lai'}</td>
                      <td>{order.totalAmount?.toLocaleString('vi-VN')} ₫</td>
                      <td>{paidAmount.toLocaleString('vi-VN')} ₫</td>
                      <td><strong>{remaining.toLocaleString('vi-VN')} ₫</strong></td>
                      <td>{order.orderDate ? new Date(order.orderDate).toLocaleDateString('vi-VN') : '-'}</td>
                      <td>
                        <button 
                          className="btn-primary" 
                          onClick={() => handleCreatePayment(order)}
                          style={{ marginRight: '5px' }}
                        >
                          Thanh toán
                        </button>
                        <button 
                          className="btn-view" 
                          onClick={() => handleViewOrderPayments(order)}
                        >
                          Xem lịch sử
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Section lịch sử thanh toán */}
      <div>
        <h2>Lịch sử thanh toán</h2>
        <div className="toolbar">
          <div className="search-box">
            <input
              type="text"
              placeholder="Tìm kiếm theo tên khách hàng, mã đơn, mã thanh toán..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="filter-box">
            <select value={filterMethod} onChange={(e) => setFilterMethod(e.target.value)}>
              <option value="all">Tất cả phương thức</option>
              <option value="cash">Tiền mặt</option>
              <option value="card">Thẻ</option>
              <option value="bank_transfer">Chuyển khoản</option>
              <option value="e-wallet">Ví điện tử</option>
            </select>
          </div>
          <div className="filter-box">
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              placeholder="Lọc theo ngày"
            />
          </div>
        </div>

        {loading && <div style={{ padding: '20px', textAlign: 'center' }}>Đang tải...</div>}

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Mã thanh toán</th>
                <th>Mã đơn</th>
                <th>Khách hàng</th>
                <th>Số tiền</th>
                <th>Phương thức</th>
                <th>Ngày thanh toán</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 && !loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                    Không có giao dịch thanh toán nào
                  </td>
                </tr>
              ) : (
                payments.map(payment => (
                  <tr key={payment.paymentId}>
                    <td>#{payment.paymentId}</td>
                    <td>#{payment.orderId}</td>
                    <td>{payment.order?.customer?.name || 'Khách vãng lai'}</td>
                    <td>{payment.amount?.toLocaleString('vi-VN')} ₫</td>
                    <td>{getPaymentMethodName(payment.paymentMethod)}</td>
                    <td>{payment.paymentDate ? new Date(payment.paymentDate).toLocaleDateString('vi-VN') : '-'}</td>
                    <td>
                      <button className="btn-view" onClick={() => handleView(payment)}>Xem</button>
                      <button className="btn-delete" onClick={() => handleDelete(payment.paymentId)}>Xóa</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal tạo thanh toán */}
      {showPaymentModal && selectedOrder && (
        <div className="modal-overlay" onClick={() => setShowPaymentModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Thanh toán đơn hàng #{selectedOrder.orderId}</h2>
            <div className="order-details" style={{ marginBottom: '20px' }}>
              <p><strong>Khách hàng:</strong> {selectedOrder.customer?.name || 'Khách vãng lai'}</p>
              <p><strong>Tổng tiền đơn hàng:</strong> {selectedOrder.totalAmount?.toLocaleString('vi-VN')} ₫</p>
              <p><strong>Đã thanh toán:</strong> {
                (selectedOrder.payments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0).toLocaleString('vi-VN')
              } ₫</p>
              <p><strong>Còn lại:</strong> <strong style={{ color: '#c33' }}>
                {getRemainingAmount(selectedOrder).toLocaleString('vi-VN')} ₫
              </strong></p>
            </div>
            <div className="form-group">
              <label>Số tiền thanh toán (₫)</label>
              <input
                type="number"
                value={paymentForm.amount}
                onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                placeholder="Nhập số tiền"
                min="0"
                step="1000"
                required
              />
            </div>
            <div className="form-group">
              <label>Phương thức thanh toán</label>
              <select 
                value={paymentForm.paymentMethod} 
                onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
              >
                <option value="cash">Tiền mặt</option>
                <option value="card">Thẻ</option>
                <option value="bank_transfer">Chuyển khoản</option>
                <option value="e-wallet">Ví điện tử</option>
              </select>
            </div>
            <div className="modal-actions">
              <button className="btn-primary" onClick={handleSubmitPayment}>Xác nhận thanh toán</button>
              <button className="btn-secondary" onClick={() => setShowPaymentModal(false)}>Hủy</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal xem chi tiết thanh toán */}
      {showPaymentHistoryModal && (selectedPayment || selectedOrder) && (
        <div className="modal-overlay" onClick={() => {
          setShowPaymentHistoryModal(false)
          setSelectedPayment(null)
          setSelectedOrder(null)
        }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            {selectedPayment ? (
              <>
                <h2>Chi tiết thanh toán #{selectedPayment.paymentId}</h2>
                <div className="order-details">
                  <p><strong>Mã đơn hàng:</strong> #{selectedPayment.orderId}</p>
                  <p><strong>Khách hàng:</strong> {selectedPayment.order?.customer?.name || 'Khách vãng lai'}</p>
                  <p><strong>Ngày thanh toán:</strong> {selectedPayment.paymentDate ? new Date(selectedPayment.paymentDate).toLocaleDateString('vi-VN') : '-'}</p>
                  <p><strong>Phương thức thanh toán:</strong> {getPaymentMethodName(selectedPayment.paymentMethod)}</p>
                  <div className="order-total">
                    <strong>Số tiền: {selectedPayment.amount?.toLocaleString('vi-VN')} ₫</strong>
                  </div>
                </div>
              </>
            ) : selectedOrder ? (
              <>
                <h2>Lịch sử thanh toán - Đơn hàng #{selectedOrder.orderId}</h2>
                <div className="order-details" style={{ marginBottom: '20px' }}>
                  <p><strong>Khách hàng:</strong> {selectedOrder.customer?.name || 'Khách vãng lai'}</p>
                  <p><strong>Tổng tiền đơn hàng:</strong> {selectedOrder.totalAmount?.toLocaleString('vi-VN')} ₫</p>
                  <p><strong>Đã thanh toán:</strong> {
                    (selectedOrder.payments?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0).toLocaleString('vi-VN')
                  } ₫</p>
                  <p><strong>Còn lại:</strong> <strong style={{ color: '#c33' }}>
                    {getRemainingAmount(selectedOrder).toLocaleString('vi-VN')} ₫
                  </strong></p>
                </div>
                {selectedOrder.payments && selectedOrder.payments.length > 0 ? (
                  <div>
                    <h3>Danh sách thanh toán:</h3>
                    <table style={{ width: '100%', marginTop: '10px' }}>
                      <thead>
                        <tr>
                          <th>Mã thanh toán</th>
                          <th>Số tiền</th>
                          <th>Phương thức</th>
                          <th>Ngày</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedOrder.payments.map(payment => (
                          <tr key={payment.paymentId}>
                            <td>#{payment.paymentId}</td>
                            <td>{payment.amount?.toLocaleString('vi-VN')} ₫</td>
                            <td>{getPaymentMethodName(payment.paymentMethod)}</td>
                            <td>{payment.paymentDate ? new Date(payment.paymentDate).toLocaleDateString('vi-VN') : '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p>Chưa có thanh toán nào</p>
                )}
              </>
            ) : null}
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => {
                setShowPaymentHistoryModal(false)
                setSelectedPayment(null)
                setSelectedOrder(null)
              }}>Đóng</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal xác nhận xóa */}
      {showDeleteConfirm && (
        <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Xác nhận xóa giao dịch thanh toán</h2>
            <p>Bạn có chắc chắn muốn xóa giao dịch thanh toán này? Hành động này không thể hoàn tác.</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => {
                setShowDeleteConfirm(false)
                setPaymentToDelete(null)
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

export default CounterPayment
