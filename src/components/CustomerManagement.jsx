import { useState, useEffect } from 'react'
import './Management.css'
import { customerService } from '../services/customerService'
import { showNotification } from './Notification'

function CustomerManagement() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState(null)
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', address: '' })
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [customerToDelete, setCustomerToDelete] = useState(null)

  useEffect(() => {
    loadCustomers()
  }, [searchTerm])

  const loadCustomers = async () => {
    setLoading(true)
    try {
      const params = {
        pageSize: 100
      }
      if (searchTerm) {
        params.searchString = searchTerm
      }
      const response = await customerService.getCustomers(params)
      setCustomers(response.data || [])
      setError('')
    } catch (err) {
      setError('Không thể tải danh sách khách hàng')
      showNotification('Không thể tải danh sách khách hàng', 'error')
      console.error('Error loading customers:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingCustomer(null)
    setFormData({ name: '', phone: '', email: '', address: '' })
    setShowModal(true)
  }

  const handleEdit = (customer) => {
    setEditingCustomer(customer)
    setFormData({ 
      name: customer.name || '', 
      phone: customer.phone || '', 
      email: customer.email || '', 
      address: customer.address || '' 
    })
    setShowModal(true)
  }

  const handleDelete = (id) => {
    setCustomerToDelete(id)
    setShowDeleteConfirm(true)
  }

  const confirmDelete = async () => {
    if (!customerToDelete) return
    
    try {
      await customerService.deleteCustomer(customerToDelete)
      await loadCustomers()
      showNotification('Xóa khách hàng thành công', 'success')
      setShowDeleteConfirm(false)
      setCustomerToDelete(null)
    } catch (err) {
      showNotification(err.message || 'Không thể xóa khách hàng', 'error')
      setShowDeleteConfirm(false)
      setCustomerToDelete(null)
    }
  }

  const handleSave = async () => {
    if (!formData.name) {
      showNotification('Vui lòng nhập tên khách hàng', 'warning')
      return
    }

    try {
      if (editingCustomer) {
        await customerService.updateCustomer(editingCustomer.customerId, {
          ...editingCustomer,
          ...formData
        })
        showNotification('Cập nhật khách hàng thành công', 'success')
      } else {
        await customerService.createCustomer(formData)
        showNotification('Tạo khách hàng thành công', 'success')
      }
      
      setShowModal(false)
      await loadCustomers()
    } catch (err) {
      showNotification(err.message || 'Không thể lưu khách hàng', 'error')
    }
  }

  return (
    <div className="management-page">
      <div className="page-header">
        <h1>Quản lý khách hàng</h1>
        <button className="btn-primary" onClick={handleAdd}>+ Thêm khách hàng</button>
      </div>

      {error && <div className="error-message" style={{ margin: '10px 0', padding: '10px', background: '#fee', color: '#c33' }}>{error}</div>}

      <div className="toolbar">
        <div className="search-box">
          <input
            type="text"
            placeholder="Tìm kiếm theo tên, số điện thoại, email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-box">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">Tất cả</option>
            <option value="high">Khách hàng VIP</option>
            <option value="normal">Khách hàng thường</option>
          </select>
        </div>
      </div>

      {loading && <div style={{ padding: '20px', textAlign: 'center' }}>Đang tải...</div>}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên khách hàng</th>
              <th>Số điện thoại</th>
              <th>Email</th>
              <th>Địa chỉ</th>
              <th>Ngày tạo</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 && !loading ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                  Không có khách hàng nào
                </td>
              </tr>
            ) : (
              customers.map(customer => (
                <tr key={customer.customerId}>
                  <td>{customer.customerId}</td>
                  <td>{customer.name}</td>
                  <td>{customer.phone || '-'}</td>
                  <td>{customer.email || '-'}</td>
                  <td>{customer.address || '-'}</td>
                  <td>{customer.createdAt ? new Date(customer.createdAt).toLocaleDateString('vi-VN') : '-'}</td>
                  <td>
                    <button className="btn-edit" onClick={() => handleEdit(customer)}>Sửa</button>
                    <button className="btn-delete" onClick={() => handleDelete(customer.customerId)}>Xóa</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{editingCustomer ? 'Sửa khách hàng' : 'Thêm khách hàng'}</h2>
            <div className="form-group">
              <label>Tên khách hàng</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Số điện thoại</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Địa chỉ</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            </div>
            <div className="modal-actions">
              <button className="btn-primary" onClick={handleSave}>Lưu</button>
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Hủy</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal xác nhận xóa */}
      {showDeleteConfirm && (
        <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Xác nhận xóa khách hàng</h2>
            <p>Bạn có chắc chắn muốn xóa khách hàng này? Hành động này không thể hoàn tác.</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => {
                setShowDeleteConfirm(false)
                setCustomerToDelete(null)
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

export default CustomerManagement
