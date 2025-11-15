import { useState, useEffect } from 'react'
import './Management.css'
import { productService } from '../services/productService'
import { categoryService } from '../services/categoryService'
import { supplierService } from '../services/supplierService'
import { showNotification } from './Notification'

function ProductManagement() {
  const [categories, setCategories] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [formData, setFormData] = useState({ 
    productName: '', 
    categoryId: '', 
    supplierId: '', 
    barcode: '', 
    price: '', 
    unit: 'pcs' 
  })
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [productToDelete, setProductToDelete] = useState(null)

  const loadCategories = async () => {
    try {
      const response = await categoryService.getCategories({ pageSize: 100 })
      setCategories(response.data || [])
    } catch (err) {
      console.error('Error loading categories:', err)
    }
  }

  const loadSuppliers = async () => {
    try {
      const response = await supplierService.getSuppliers({ pageSize: 100 })
      setSuppliers(response.data || [])
    } catch (err) {
      console.error('Error loading suppliers:', err)
    }
  }

  const loadProducts = async () => {
    try {
      const params = {
        pageSize: 100
      }
      if (searchTerm) {
        params.searchString = searchTerm
      }
      if (filterCategory !== 'all') {
        params.categoryId = parseInt(filterCategory)
      }
      const response = await productService.getProducts(params)
      setProducts(response.data || [])
      setError('')
    } catch (err) {
      setError('Không thể tải danh sách sản phẩm')
      showNotification('Không thể tải danh sách sản phẩm', 'error')
      console.error('Error loading products:', err)
    }
  }

  // Load dữ liệu khi component mount
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        await Promise.all([
          loadCategories(),
          loadSuppliers(),
          loadProducts()
        ])
      } catch {
        setError('Không thể tải dữ liệu')
        showNotification('Không thể tải dữ liệu', 'error')
      } finally {
        setLoading(false)
      }
    }
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Load lại products khi search hoặc filter thay đổi
  useEffect(() => {
    loadProducts()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm, filterCategory])

  const handleAdd = () => {
    setEditingProduct(null)
    setFormData({ productName: '', categoryId: '', supplierId: '', barcode: '', price: '', unit: 'pcs' })
    setShowModal(true)
  }

  const handleEdit = (product) => {
    setEditingProduct(product)
    setFormData({ 
      productName: product.productName || '', 
      categoryId: product.categoryId || '', 
      supplierId: product.supplierId || '', 
      barcode: product.barcode || '', 
      price: product.price || '', 
      unit: product.unit || 'pcs' 
    })
    setShowModal(true)
  }

  const handleDelete = (id) => {
    setProductToDelete(id)
    setShowDeleteConfirm(true)
  }

  const confirmDelete = async () => {
    if (!productToDelete) return
    
    try {
      await productService.deleteProduct(productToDelete)
      await loadProducts()
      showNotification('Xóa sản phẩm thành công', 'success')
      setShowDeleteConfirm(false)
      setProductToDelete(null)
    } catch (err) {
      showNotification(err.message || 'Không thể xóa sản phẩm', 'error')
      setShowDeleteConfirm(false)
      setProductToDelete(null)
    }
  }

  const handleSave = async () => {
    if (!formData.productName || !formData.price) {
      showNotification('Vui lòng điền đầy đủ thông tin', 'warning')
      return
    }

    try {
      // Xử lý categoryId và supplierId - chỉ gửi nếu có giá trị hợp lệ
      const productData = {
        productName: formData.productName,
        barcode: formData.barcode || null,
        price: parseFloat(formData.price),
        unit: formData.unit || 'pcs'
      }

      // Chỉ thêm categoryId nếu có giá trị hợp lệ
      if (formData.categoryId && formData.categoryId !== '' && !isNaN(parseInt(formData.categoryId))) {
        productData.categoryId = parseInt(formData.categoryId)
      } else {
        productData.categoryId = null
      }

      // Chỉ thêm supplierId nếu có giá trị hợp lệ
      if (formData.supplierId && formData.supplierId !== '' && !isNaN(parseInt(formData.supplierId))) {
        productData.supplierId = parseInt(formData.supplierId)
      } else {
        productData.supplierId = null
      }

      if (editingProduct) {
        await productService.updateProduct(editingProduct.productId, {
          ...editingProduct,
          ...productData
        })
        showNotification('Cập nhật sản phẩm thành công', 'success')
      } else {
        await productService.createProduct(productData)
        showNotification('Tạo sản phẩm thành công', 'success')
      }
      
      setShowModal(false)
      await loadProducts()
    } catch (err) {
      let errorMessage = err.message || 'Không thể lưu sản phẩm'
      if (err.error) {
        errorMessage += ` - Chi tiết: ${err.error}`
      }
      showNotification(errorMessage, 'error')
      console.error('Error saving product:', err)
    }
  }

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.categoryId === categoryId)
    return category ? category.categoryName : ''
  }

  const getSupplierName = (supplierId) => {
    const supplier = suppliers.find(s => s.supplierId === supplierId)
    return supplier ? supplier.name : ''
  }

  return (
    <div className="management-page">
      <div className="page-header">
        <h1>Quản lý sản phẩm</h1>
        <button className="btn-primary" onClick={handleAdd}>+ Thêm sản phẩm</button>
      </div>

      {error && <div className="error-message" style={{ margin: '10px 0', padding: '10px', background: '#fee', color: '#c33' }}>{error}</div>}

      <div className="toolbar">
        <div className="search-box">
          <input
            type="text"
            placeholder="Tìm kiếm theo tên, barcode..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-box">
          <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
            <option value="all">Tất cả danh mục</option>
            {categories.map(cat => (
              <option key={cat.categoryId} value={cat.categoryId}>{cat.categoryName}</option>
            ))}
          </select>
        </div>
      </div>

      {loading && <div style={{ padding: '20px', textAlign: 'center' }}>Đang tải...</div>}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên sản phẩm</th>
              <th>Danh mục</th>
              <th>Barcode</th>
              <th>Giá</th>
              <th>Đơn vị</th>
              <th>Nhà cung cấp</th>
              <th>Ngày tạo</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {products.length === 0 && !loading ? (
              <tr>
                <td colSpan="9" style={{ textAlign: 'center', padding: '20px' }}>
                  Không có sản phẩm nào
                </td>
              </tr>
            ) : (
              products.map(product => (
                <tr key={product.productId}>
                  <td>{product.productId}</td>
                  <td>{product.productName}</td>
                  <td>{getCategoryName(product.categoryId)}</td>
                  <td>{product.barcode || '-'}</td>
                  <td>{product.price?.toLocaleString('vi-VN')} ₫</td>
                  <td>{product.unit || '-'}</td>
                  <td>{getSupplierName(product.supplierId)}</td>
                  <td>{product.createdAt ? new Date(product.createdAt).toLocaleDateString('vi-VN') : '-'}</td>
                  <td>
                    <button className="btn-edit" onClick={() => handleEdit(product)}>Sửa</button>
                    <button className="btn-delete" onClick={() => handleDelete(product.productId)}>Xóa</button>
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
            <h2>{editingProduct ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h2>
            <div className="form-group">
              <label>Tên sản phẩm</label>
              <input
                type="text"
                value={formData.productName}
                onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Danh mục</label>
              <select value={formData.categoryId} onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}>
                <option value="">Chọn danh mục</option>
                {categories.map(cat => (
                  <option key={cat.categoryId} value={cat.categoryId}>{cat.categoryName}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Nhà cung cấp</label>
              <select value={formData.supplierId} onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}>
                <option value="">Chọn nhà cung cấp</option>
                {suppliers.map(sup => (
                  <option key={sup.supplierId} value={sup.supplierId}>{sup.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Barcode</label>
              <input
                type="text"
                value={formData.barcode}
                onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                placeholder="Mã vạch sản phẩm"
              />
            </div>
            <div className="form-group">
              <label>Giá (₫)</label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Đơn vị</label>
              <input
                type="text"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                placeholder="VD: chai, thỏi, lọ, pcs..."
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
            <h2>Xác nhận xóa sản phẩm</h2>
            <p>Bạn có chắc chắn muốn xóa sản phẩm này? Hành động này không thể hoàn tác.</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => {
                setShowDeleteConfirm(false)
                setProductToDelete(null)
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

export default ProductManagement
