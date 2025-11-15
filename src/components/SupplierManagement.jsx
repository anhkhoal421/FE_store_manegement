import { useState, useEffect } from 'react'
import './Management.css'
import { supplierService } from '../services/supplierService'
import { showNotification } from './Notification'

function SupplierManagement() {
  const [suppliers, setSuppliers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState(null)
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', address: '' })
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [supplierToDelete, setSupplierToDelete] = useState(null)

  useEffect(() => {
    loadSuppliers()
  }, [searchTerm])

  const loadSuppliers = async () => {
    setLoading(true)
    try {
      const params = {
        pageSize: 100
      }
      if (searchTerm) {
        params.searchString = searchTerm
      }
      const response = await supplierService.getSuppliers(params)
      setSuppliers(response.data || [])
      setError('')
    } catch (err) {
      setError('Không thể tải danh sách nhà cung cấp')
      showNotification('Không thể tải danh sách nhà cung cấp', 'error')
      console.error('Error loading suppliers:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingSupplier(null)
    setFormData({ name: '', phone: '', email: '', address: '' })
    setShowModal(true)
  }

  const handleEdit = (supplier) => {
    setEditingSupplier(supplier)
    setFormData({ 
      name: supplier.name || '', 
      phone: supplier.phone || '', 
      email: supplier.email || '', 
      address: supplier.address || '' 
    })
    setShowModal(true)
  }

  const handleDelete = (id) => {
    setSupplierToDelete(id)
    setShowDeleteConfirm(true)
  }

  const confirmDelete = async () => {
    if (!supplierToDelete) return
    
    try {
      await supplierService.deleteSupplier(supplierToDelete)
      await loadSuppliers()
      showNotification('Xóa nhà cung cấp thành công', 'success')
      setShowDeleteConfirm(false)
      setSupplierToDelete(null)
    } catch (err) {
      showNotification(err.message || 'Không thể xóa nhà cung cấp', 'error')
      setShowDeleteConfirm(false)
      setSupplierToDelete(null)
    }
  }

  const handleSave = async () => {
    if (!formData.name) {
      showNotification('Vui lòng nhập tên nhà cung cấp', 'warning')
      return
    }

    try {
      if (editingSupplier) {
        await supplierService.updateSupplier(editingSupplier.supplierId, {
          ...editingSupplier,
          ...formData
        })
        showNotification('Cập nhật nhà cung cấp thành công', 'success')
      } else {
        await supplierService.createSupplier(formData)
        showNotification('Tạo nhà cung cấp thành công', 'success')
      }
      
      setShowModal(false)
      await loadSuppliers()
    } catch (err) {
      showNotification(err.message || 'Không thể lưu nhà cung cấp', 'error')
    }
  }

  return (
    <div className="management-page">
      <div className="page-header">
        <h1>Quản lý nhà cung cấp</h1>
        <button className="btn-primary" onClick={handleAdd}>+ Thêm nhà cung cấp</button>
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
      </div>

      {loading && <div style={{ padding: '20px', textAlign: 'center' }}>Đang tải...</div>}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên công ty</th>
              <th>Số điện thoại</th>
              <th>Email</th>
              <th>Địa chỉ</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.length === 0 && !loading ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                  Không có nhà cung cấp nào
                </td>
              </tr>
            ) : (
              suppliers.map(supplier => (
                <tr key={supplier.supplierId}>
                  <td>{supplier.supplierId}</td>
                  <td>{supplier.name}</td>
                  <td>{supplier.phone || '-'}</td>
                  <td>{supplier.email || '-'}</td>
                  <td>{supplier.address || '-'}</td>
                  <td>
                    <button className="btn-edit" onClick={() => handleEdit(supplier)}>Sửa</button>
                    <button className="btn-delete" onClick={() => handleDelete(supplier.supplierId)}>Xóa</button>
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
            <h2>{editingSupplier ? 'Sửa nhà cung cấp' : 'Thêm nhà cung cấp'}</h2>
            <div className="form-group">
              <label>Tên công ty</label>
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
            <h2>Xác nhận xóa nhà cung cấp</h2>
            <p>Bạn có chắc chắn muốn xóa nhà cung cấp này? Hành động này không thể hoàn tác.</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => {
                setShowDeleteConfirm(false)
                setSupplierToDelete(null)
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

export default SupplierManagement
