import { useState, useEffect } from 'react'
import './Management.css'
import { promotionService } from '../services/promotionService'
import { showNotification } from './Notification'

function DiscountManagement() {
  const [discounts, setDiscounts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editingDiscount, setEditingDiscount] = useState(null)
  const [formData, setFormData] = useState({ 
    promoCode: '', 
    description: '', 
    discountType: 'percent', 
    discountValue: '', 
    minOrderAmount: '', 
    startDate: '', 
    endDate: '', 
    usageLimit: '', 
    status: 'active' 
  })
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [discountToDelete, setDiscountToDelete] = useState(null)

  useEffect(() => {
    loadDiscounts()
  }, [searchTerm, filterStatus])

  const loadDiscounts = async () => {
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
      const response = await promotionService.getPromotions(params)
      setDiscounts(response.data || [])
      setError('')
    } catch (err) {
      setError('Không thể tải danh sách mã giảm giá')
      showNotification('Không thể tải danh sách mã giảm giá', 'error')
      console.error('Error loading discounts:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingDiscount(null)
    setFormData({ 
      promoCode: '', 
      description: '', 
      discountType: 'percent', 
      discountValue: '', 
      minOrderAmount: '', 
      startDate: '', 
      endDate: '', 
      usageLimit: '', 
      status: 'active' 
    })
    setShowModal(true)
  }

  const handleEdit = (discount) => {
    setEditingDiscount(discount)
    setFormData({ 
      promoCode: discount.promoCode || '', 
      description: discount.description || '', 
      discountType: discount.discountType || 'percent', 
      discountValue: discount.discountValue || '', 
      minOrderAmount: discount.minOrderAmount || '', 
      startDate: discount.startDate ? new Date(discount.startDate).toISOString().split('T')[0] : '', 
      endDate: discount.endDate ? new Date(discount.endDate).toISOString().split('T')[0] : '', 
      usageLimit: discount.usageLimit || '', 
      status: discount.status || 'active' 
    })
    setShowModal(true)
  }

  const handleDelete = (id) => {
    setDiscountToDelete(id)
    setShowDeleteConfirm(true)
  }

  const confirmDelete = async () => {
    if (!discountToDelete) return
    
    try {
      await promotionService.deletePromotion(discountToDelete)
      await loadDiscounts()
      showNotification('Xóa mã giảm giá thành công', 'success')
      setShowDeleteConfirm(false)
      setDiscountToDelete(null)
    } catch (err) {
      showNotification(err.message || 'Không thể xóa mã giảm giá', 'error')
      setShowDeleteConfirm(false)
      setDiscountToDelete(null)
    }
  }

  const handleSave = async () => {
    if (!formData.promoCode || !formData.discountValue) {
      showNotification('Vui lòng điền đầy đủ thông tin', 'warning')
      return
    }

    try {
      const promotionData = {
        promoCode: formData.promoCode.toUpperCase(),
        description: formData.description,
        discountType: formData.discountType,
        discountValue: parseFloat(formData.discountValue),
        minOrderAmount: parseFloat(formData.minOrderAmount) || 0,
        startDate: formData.startDate,
        endDate: formData.endDate,
        usageLimit: parseInt(formData.usageLimit) || 0,
        status: formData.status
      }

      if (editingDiscount) {
        await promotionService.updatePromotion(editingDiscount.promoId, {
          ...editingDiscount,
          ...promotionData
        })
      } else {
        await promotionService.createPromotion(promotionData)
      }
      
      setShowModal(false)
      await loadDiscounts()
      showNotification(editingDiscount ? 'Cập nhật mã giảm giá thành công' : 'Tạo mã giảm giá thành công', 'success')
    } catch (err) {
      showNotification(err.message || 'Không thể lưu mã giảm giá', 'error')
    }
  }

  return (
    <div className="management-page">
      <div className="page-header">
        <h1>Quản lý mã giảm giá</h1>
        <button className="btn-primary" onClick={handleAdd}>+ Thêm mã giảm giá</button>
      </div>

      {error && <div className="error-message" style={{ margin: '10px 0', padding: '10px', background: '#fee', color: '#c33' }}>{error}</div>}

      <div className="toolbar">
        <div className="search-box">
          <input
            type="text"
            placeholder="Tìm kiếm theo mã, mô tả..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-box">
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="all">Tất cả</option>
            <option value="active">Đang hoạt động</option>
            <option value="inactive">Đã hết hạn</option>
          </select>
        </div>
      </div>

      {loading && <div style={{ padding: '20px', textAlign: 'center' }}>Đang tải...</div>}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Mã giảm giá</th>
              <th>Mô tả</th>
              <th>Loại</th>
              <th>Giá trị</th>
              <th>Đơn tối thiểu</th>
              <th>Ngày bắt đầu</th>
              <th>Ngày kết thúc</th>
              <th>Đã dùng/Limit</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {discounts.length === 0 && !loading ? (
              <tr>
                <td colSpan="11" style={{ textAlign: 'center', padding: '20px' }}>
                  Không có mã giảm giá nào
                </td>
              </tr>
            ) : (
              discounts.map(discount => (
                <tr key={discount.promoId}>
                  <td>{discount.promoId}</td>
                  <td><strong>{discount.promoCode}</strong></td>
                  <td>{discount.description || '-'}</td>
                  <td>{discount.discountType === 'percent' ? 'Phần trăm' : 'Cố định'}</td>
                  <td>{discount.discountType === 'percent' ? `${discount.discountValue}%` : `${discount.discountValue?.toLocaleString('vi-VN')} ₫`}</td>
                  <td>{discount.minOrderAmount?.toLocaleString('vi-VN')} ₫</td>
                  <td>{discount.startDate ? new Date(discount.startDate).toLocaleDateString('vi-VN') : '-'}</td>
                  <td>{discount.endDate ? new Date(discount.endDate).toLocaleDateString('vi-VN') : '-'}</td>
                  <td>{discount.usedCount || 0}/{discount.usageLimit || 0}</td>
                  <td><span className={`status-badge ${discount.status}`}>{discount.status === 'active' ? 'Hoạt động' : 'Hết hạn'}</span></td>
                  <td>
                    <button className="btn-edit" onClick={() => handleEdit(discount)}>Sửa</button>
                    <button className="btn-delete" onClick={() => handleDelete(discount.promoId)}>Xóa</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '90vh', overflowY: 'auto' }}>
            <h2>{editingDiscount ? 'Sửa mã giảm giá' : 'Thêm mã giảm giá'}</h2>
            <div className="form-group">
              <label>Mã giảm giá</label>
              <input
                type="text"
                value={formData.promoCode}
                onChange={(e) => setFormData({ ...formData, promoCode: e.target.value.toUpperCase() })}
                placeholder="VD: SALE10"
                required
              />
            </div>
            <div className="form-group">
              <label>Mô tả</label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Mô tả mã giảm giá"
              />
            </div>
            <div className="form-group">
              <label>Loại giảm giá</label>
              <select value={formData.discountType} onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}>
                <option value="percent">Phần trăm (%)</option>
                <option value="fixed">Cố định (₫)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Giá trị</label>
              <input
                type="number"
                value={formData.discountValue}
                onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                placeholder={formData.discountType === 'percent' ? '10' : '50000'}
                required
              />
            </div>
            <div className="form-group">
              <label>Đơn hàng tối thiểu (₫)</label>
              <input
                type="number"
                value={formData.minOrderAmount}
                onChange={(e) => setFormData({ ...formData, minOrderAmount: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Ngày bắt đầu</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Ngày kết thúc</label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Số lượng sử dụng tối đa (0 = không giới hạn)</label>
              <input
                type="number"
                value={formData.usageLimit}
                onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Trạng thái</label>
              <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                <option value="active">Hoạt động</option>
                <option value="inactive">Hết hạn</option>
              </select>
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
            <h2>Xác nhận xóa mã giảm giá</h2>
            <p>Bạn có chắc chắn muốn xóa mã giảm giá này? Hành động này không thể hoàn tác.</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => {
                setShowDeleteConfirm(false)
                setDiscountToDelete(null)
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

export default DiscountManagement
