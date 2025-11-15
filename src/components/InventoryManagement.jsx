import { useState, useEffect } from 'react'
import './Management.css'
import { inventoryService } from '../services/inventoryService'
import { productService } from '../services/productService'
import { showNotification } from './Notification'

function InventoryManagement() {
  const [inventory, setInventory] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    loadInventory()
  }, [searchTerm])

  const loadData = async () => {
    try {
      await Promise.all([
        loadProducts(),
        loadInventory()
      ])
    } catch (err) {
      console.error('Error loading data:', err)
    }
  }

  const loadProducts = async () => {
    try {
      const response = await productService.getProducts({ pageSize: 100 })
      setProducts(response.data || [])
    } catch (err) {
      console.error('Error loading products:', err)
    }
  }

  const loadInventory = async () => {
    setLoading(true)
    try {
      const params = {
        pageSize: 100
      }
      if (searchTerm) {
        params.searchString = searchTerm
      }
      const response = await inventoryService.getInventories(params)
      setInventory(response.data || [])
      setError('')
    } catch (err) {
      setError('Không thể tải danh sách tồn kho')
      console.error('Error loading inventory:', err)
    } finally {
      setLoading(false)
    }
  }

  const getProductName = (productId) => {
    const product = products.find(p => p.productId === productId)
    return product ? product.productName : 'N/A'
  }

  const handleEdit = async (item) => {
    const newQuantity = prompt(`Nhập số lượng mới cho ${getProductName(item.productId)}:`, item.quantity)
    if (newQuantity !== null && !isNaN(newQuantity)) {
      try {
        await inventoryService.updateInventory(item.inventoryId, {
          ...item,
          quantity: parseInt(newQuantity)
        })
        await loadInventory()
        showNotification('Cập nhật tồn kho thành công', 'success')
      } catch (err) {
        showNotification(err.message || 'Không thể cập nhật tồn kho', 'error')
      }
    }
  }

  return (
    <div className="management-page">
      <div className="page-header">
        <h1>Quản lý kho hàng</h1>
      </div>

      {error && <div className="error-message" style={{ margin: '10px 0', padding: '10px', background: '#fee', color: '#c33' }}>{error}</div>}

      <div className="toolbar">
        <div className="search-box">
          <input
            type="text"
            placeholder="Tìm kiếm theo tên sản phẩm..."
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
              <th>Sản phẩm</th>
              <th>Số lượng</th>
              <th>Ngày cập nhật</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {inventory.length === 0 && !loading ? (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>
                  Không có sản phẩm nào trong kho
                </td>
              </tr>
            ) : (
              inventory.map(item => (
                <tr key={item.inventoryId}>
                  <td>{item.inventoryId}</td>
                  <td>{item.product ? item.product.productName : getProductName(item.productId)}</td>
                  <td>{item.quantity}</td>
                  <td>{item.updatedAt ? new Date(item.updatedAt).toLocaleDateString('vi-VN') : '-'}</td>
                  <td>
                    <button className="btn-edit" onClick={() => handleEdit(item)}>Sửa số lượng</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default InventoryManagement
