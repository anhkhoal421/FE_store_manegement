import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Login from './components/Login'
import Layout from './components/Layout'
import Dashboard from './components/Dashboard'
import CustomerManagement from './components/CustomerManagement'
import ProductManagement from './components/ProductManagement'
import DiscountManagement from './components/DiscountManagement'
import Shopping from './components/Shopping'
import CounterPayment from './components/CounterPayment'
import RevenueStatistics from './components/RevenueStatistics'
import OrderManagement from './components/OrderManagement'
import SupplierManagement from './components/SupplierManagement'
import InventoryManagement from './components/InventoryManagement'
import EmployeeManagement from './components/EmployeeManagement'
import CategoryManagement from './components/CategoryManagement'
import { authService } from './services/authService'
import NotificationContainer from './components/Notification'
import './App.css'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    // Check if user is logged in using authService
    if (authService.isAuthenticated()) {
      setIsAuthenticated(true)
    }
  }, [])

  const handleLogin = () => {
    setIsAuthenticated(true)
  }

  const handleLogout = async () => {
    await authService.logout()
    setIsAuthenticated(false)
  }

  return (
    <Router>
      <NotificationContainer />
      <Routes>
        <Route 
          path="/login" 
          element={
            isAuthenticated ? 
            <Navigate to="/" replace /> : 
            <Login onLogin={handleLogin} />
          } 
        />
        <Route 
          path="/*" 
          element={
            isAuthenticated ? 
            <Layout onLogout={handleLogout} /> : 
            <Navigate to="/login" replace />
          } 
        >
          <Route index element={<Dashboard />} />
          <Route path="customers" element={<CustomerManagement />} />
          <Route path="products" element={<ProductManagement />} />
          <Route path="discounts" element={<DiscountManagement />} />
          <Route path="shopping" element={<Shopping />} />
          <Route path="counter-payment" element={<CounterPayment />} />
          <Route path="revenue" element={<RevenueStatistics />} />
          <Route path="orders" element={<OrderManagement />} />
          <Route path="suppliers" element={<SupplierManagement />} />
          <Route path="inventory" element={<InventoryManagement />} />
          <Route path="employees" element={<EmployeeManagement />} />
          <Route path="categories" element={<CategoryManagement />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
