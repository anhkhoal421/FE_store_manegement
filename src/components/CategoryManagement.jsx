import { useState, useEffect } from 'react'
import './Management.css'
import { categoryService } from '../services/categoryService'
import { showNotification } from './Notification'

function CategoryManagement() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [formData, setFormData] = useState({ categoryName: '' })
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [categoryToDelete, setCategoryToDelete] = useState(null)

  useEffect(() => {
    loadCategories()
  }, [searchTerm])

  const loadCategories = async () => {
    setLoading(true)
    try {
      const params = {
        pageSize: 100
      }
      if (searchTerm) {
        params.searchString = searchTerm
      }
      const response = await categoryService.getCategories(params)
      setCategories(response.data || [])
      setError('')
    } catch (err) {
      setError('Không thể tải danh sách danh mục')
      showNotification('Không thể tải danh sách danh mục', 'error')
      console.error('Error loading categories:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingCategory(null)
    setFormData({ categoryName: '' })
    setShowModal(true)
  }

  const handleEdit = (category) => {
    setEditingCategory(category)
    setFormData({ categoryName: category.categoryName || '' })
    setShowModal(true)
  }

  const handleDelete = (id) => {
    setCategoryToDelete(id)
    setShowDeleteConfirm(true)
  }

  const confirmDelete = async () => {
    if (!categoryToDelete) return
    
    try {
      await categoryService.deleteCategory(categoryToDelete)
      await loadCategories()
      showNotification('Xóa danh mục thành công', 'success')
      setShowDeleteConfirm(false)
      setCategoryToDelete(null)
    } catch (err) {
      showNotification(err.message || 'Không thể xóa danh mục', 'error')
      setShowDeleteConfirm(false)
      setCategoryToDelete(null)
    }
  }

  const handleSave = async () => {
    if (!formData.categoryName) {
      showNotification('Vui lòng nhập tên danh mục', 'warning')
      return
    }

    try {
      if (editingCategory) {
        await categoryService.updateCategory(editingCategory.categoryId, {
          ...editingCategory,
          categoryName: formData.categoryName
        })
        showNotification('Cập nhật danh mục thành công', 'success')
      } else {
        await categoryService.createCategory({
          categoryName: formData.categoryName
        })
        showNotification('Tạo danh mục thành công', 'success')
      }
      
      setShowModal(false)
      await loadCategories()
    } catch (err) {
      showNotification(err.message || 'Không thể lưu danh mục', 'error')
    }
  }

  return (
    <div className="management-page">
      <div className="page-header">
        <h1>Quản lý danh mục</h1>
        <button className="btn-primary" onClick={handleAdd}>+ Thêm danh mục</button>
      </div>

      {error && <div className="error-message" style={{ margin: '10px 0', padding: '10px', background: '#fee', color: '#c33' }}>{error}</div>}

      <div className="toolbar">
        <div className="search-box">
          <input
            type="text"
            placeholder="Tìm kiếm theo tên danh mục..."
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
              <th>Tên danh mục</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {categories.length === 0 && !loading ? (
              <tr>
                <td colSpan="3" style={{ textAlign: 'center', padding: '20px' }}>
                  Không có danh mục nào
                </td>
              </tr>
            ) : (
              categories.map(category => (
                <tr key={category.categoryId}>
                  <td>{category.categoryId}</td>
                  <td><strong>{category.categoryName}</strong></td>
                  <td>
                    <button className="btn-edit" onClick={() => handleEdit(category)}>Sửa</button>
                    <button className="btn-delete" onClick={() => handleDelete(category.categoryId)}>Xóa</button>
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
            <h2>{editingCategory ? 'Sửa danh mục' : 'Thêm danh mục'}</h2>
            <div className="form-group">
              <label>Tên danh mục</label>
              <input
                type="text"
                value={formData.categoryName}
                onChange={(e) => setFormData({ ...formData, categoryName: e.target.value })}
                required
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
            <h2>Xác nhận xóa danh mục</h2>
            <p>Bạn có chắc chắn muốn xóa danh mục này? Hành động này không thể hoàn tác.</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => {
                setShowDeleteConfirm(false)
                setCategoryToDelete(null)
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

export default CategoryManagement
