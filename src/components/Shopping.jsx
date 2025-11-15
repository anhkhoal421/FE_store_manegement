import { useState, useEffect } from 'react'
import './Shopping.css'
import { productService } from '../services/productService'
import { customerService } from '../services/customerService'
import { promotionService } from '../services/promotionService'
import { orderService } from '../services/orderService'
import { showNotification } from './Notification'

function Shopping() {
  const [cart, setCart] = useState([])
  const [products, setProducts] = useState([])
  const [customers, setCustomers] = useState([])
  const [filteredCustomers, setFilteredCustomers] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [discountCode, setDiscountCode] = useState('')
  const [appliedDiscount, setAppliedDiscount] = useState(null)
  const [phoneSearch, setPhoneSearch] = useState('')
  const [searchingCustomer, setSearchingCustomer] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    loadProducts()
  }, [searchTerm])

  const loadData = async () => {
    try {
      await Promise.all([
        loadProducts(),
        loadCustomers()
      ])
    } catch (err) {
      console.error('Error loading data:', err)
    }
  }

  const loadProducts = async () => {
    setLoading(true)
    try {
      const params = {
        pageSize: 100
      }
      if (searchTerm) {
        params.searchString = searchTerm
      }
      const response = await productService.getProducts(params)
      setProducts(response.data || [])
    } catch (err) {
      console.error('Error loading products:', err)
    } finally {
      setLoading(false)
    }
  }

  const loadCustomers = async () => {
    try {
      const response = await customerService.getCustomers({ pageSize: 100 })
      setCustomers(response.data || [])
      setFilteredCustomers(response.data || [])
    } catch (err) {
      console.error('Error loading customers:', err)
    }
  }

  const searchCustomerByPhone = async () => {
    if (!phoneSearch.trim()) {
      showNotification('Vui lòng nhập số điện thoại', 'warning')
      return
    }

    setSearchingCustomer(true)
    try {
      const response = await customerService.getCustomers({ 
        searchString: phoneSearch.trim(),
        pageSize: 100 
      })
      const foundCustomers = response.data || []
      
      if (foundCustomers.length === 0) {
        showNotification('Không tìm thấy khách hàng với số điện thoại này', 'warning')
        setFilteredCustomers(customers)
      } else if (foundCustomers.length === 1) {
        // Tự động chọn nếu chỉ tìm thấy 1 khách hàng
        setSelectedCustomer(foundCustomers[0].customerId.toString())
        setFilteredCustomers(foundCustomers)
        showNotification(`Đã tìm thấy khách hàng: ${foundCustomers[0].name}`, 'success')
        setPhoneSearch('')
      } else {
        // Hiển thị danh sách các khách hàng tìm được
        setFilteredCustomers(foundCustomers)
        showNotification(`Tìm thấy ${foundCustomers.length} khách hàng`, 'info')
      }
    } catch (err) {
      showNotification('Không thể tìm kiếm khách hàng', 'error')
      console.error('Error searching customer:', err)
    } finally {
      setSearchingCustomer(false)
    }
  }

  const handlePhoneSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      searchCustomerByPhone()
    }
  }

  const resetCustomerFilter = () => {
    setPhoneSearch('')
    setFilteredCustomers(customers)
    setSelectedCustomer(null)
  }

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.productId === product.productId)
    if (existingItem) {
      setCart(cart.map(item => 
        item.productId === product.productId 
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setCart([...cart, { 
        productId: product.productId,
        name: product.productName,
        price: product.price,
        quantity: 1 
      }])
    }
  }

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.productId !== id))
  }

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      removeFromCart(id)
    } else {
      setCart(cart.map(item => 
        item.productId === id ? { ...item, quantity } : item
      ))
    }
  }

  const applyDiscount = async () => {
    if (!discountCode) return
    
    try {
      const promotions = await promotionService.getPromotions({ 
        searchString: discountCode,
        status: 'active',
        pageSize: 100
      })
      const promotion = promotions.data?.find(p => p.promoCode.toUpperCase() === discountCode.toUpperCase())
      
      if (promotion) {
        setAppliedDiscount(promotion)
        showNotification('Áp dụng mã giảm giá thành công!', 'success')
      } else {
        showNotification('Mã giảm giá không hợp lệ hoặc đã hết hạn', 'warning')
      }
    } catch (err) {
      showNotification('Không thể áp dụng mã giảm giá', 'error')
    }
  }

  const handleCheckout = async () => {
    if (cart.length === 0) {
      showNotification('Giỏ hàng trống', 'warning')
      return
    }

    try {
      const orderData = {
        customerId: selectedCustomer ? parseInt(selectedCustomer) : null,
        promoId: appliedDiscount ? appliedDiscount.promoId : null,
        items: cart.map(item => ({
          productId: item.productId,
          quantity: item.quantity
        }))
      }

      await orderService.createOrder(orderData)
      showNotification('Đặt hàng thành công!', 'success')
      setCart([])
      setAppliedDiscount(null)
      setDiscountCode('')
    } catch (err) {
      showNotification(err.message || 'Không thể đặt hàng', 'error')
    }
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  let discount = 0
  if (appliedDiscount && subtotal >= appliedDiscount.minOrderAmount) {
    if (appliedDiscount.discountType === 'percent') {
      discount = subtotal * appliedDiscount.discountValue / 100
    } else {
      discount = appliedDiscount.discountValue
    }
  }
  const total = subtotal - discount

  return (
    <div className="shopping-page">
      <h1>Mua hàng</h1>
      
      <div className="shopping-container">
        <div className="shopping-left">
          <div className="customer-select">
            <label>Chọn khách hàng:</label>
            <div className="customer-search-section">
              <div className="phone-search-box">
                <input
                  type="text"
                  placeholder="Nhập số điện thoại để tìm nhanh..."
                  value={phoneSearch}
                  onChange={(e) => setPhoneSearch(e.target.value)}
                  onKeyPress={handlePhoneSearchKeyPress}
                />
                <button 
                  onClick={searchCustomerByPhone}
                  disabled={searchingCustomer || !phoneSearch.trim()}
                >
                  {searchingCustomer ? 'Đang tìm...' : '🔍 Tìm'}
                </button>
                {phoneSearch && (
                  <button 
                    onClick={resetCustomerFilter}
                    className="btn-reset-search"
                  >
                    Xóa
                  </button>
                )}
              </div>
              <select 
                value={selectedCustomer || ''} 
                onChange={(e) => setSelectedCustomer(e.target.value)}
              >
                <option value="">Khách lẻ</option>
                {filteredCustomers.map(customer => (
                  <option key={customer.customerId} value={customer.customerId}>
                    {customer.name} {customer.phone ? `- ${customer.phone}` : ''}
                  </option>
                ))}
              </select>
              {selectedCustomer && (
                <div className="selected-customer-info">
                  Đã chọn: {filteredCustomers.find(c => c.customerId.toString() === selectedCustomer)?.name || 'Khách hàng'}
                </div>
              )}
            </div>
          </div>

          <div className="search-section">
            <input
              type="text"
              placeholder="Tìm kiếm sản phẩm..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {loading && <div style={{ padding: '20px', textAlign: 'center' }}>Đang tải...</div>}

          <div className="products-grid">
            {products.length === 0 && !loading ? (
              <p>Không có sản phẩm nào</p>
            ) : (
              products.map(product => (
                <div key={product.productId} className="product-card">
                  <h3>{product.productName}</h3>
                  <p className="price">{product.price?.toLocaleString('vi-VN')} ₫</p>
                  <p className="stock">Tồn kho: {product.inventory?.quantity || 0}</p>
                  <button 
                    onClick={() => addToCart(product)} 
                    className="btn-add-cart"
                    disabled={!product.inventory || product.inventory.quantity === 0}
                  >
                    Thêm vào giỏ
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="shopping-right">
          <div className="cart-section">
            <h2>Giỏ hàng</h2>
            {cart.length === 0 ? (
              <p>Giỏ hàng trống</p>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map(item => (
                    <div key={item.productId} className="cart-item">
                      <div className="cart-item-info">
                        <strong>{item.name}</strong>
                        <p>{item.price?.toLocaleString('vi-VN')} ₫</p>
                      </div>
                      <div className="cart-item-controls">
                        <button onClick={() => updateQuantity(item.productId, item.quantity - 1)}>-</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}>+</button>
                        <button onClick={() => removeFromCart(item.productId)} className="btn-remove">Xóa</button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="discount-section">
                  <input
                    type="text"
                    placeholder="Nhập mã giảm giá"
                    value={discountCode}
                    onChange={(e) => setDiscountCode(e.target.value)}
                  />
                  <button onClick={applyDiscount}>Áp dụng</button>
                </div>
                {appliedDiscount && (
                  <div className="applied-discount">
                    Mã {appliedDiscount.promoCode}: -{discount.toLocaleString('vi-VN')} ₫
                  </div>
                )}
                <div className="cart-summary">
                  <div className="summary-row">
                    <span>Tạm tính:</span>
                    <span>{subtotal.toLocaleString('vi-VN')} ₫</span>
                  </div>
                  {discount > 0 && (
                    <div className="summary-row">
                      <span>Giảm giá:</span>
                      <span>-{discount.toLocaleString('vi-VN')} ₫</span>
                    </div>
                  )}
                  <div className="summary-row total">
                    <span>Tổng cộng:</span>
                    <span>{total.toLocaleString('vi-VN')} ₫</span>
                  </div>
                </div>
                <button className="btn-checkout" onClick={handleCheckout}>Thanh toán</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Shopping
