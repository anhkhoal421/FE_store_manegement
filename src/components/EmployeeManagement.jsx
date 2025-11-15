import { useState, useEffect } from 'react'
import './Management.css'
import { userService } from '../services/userService'
import { showNotification } from './Notification'

function EmployeeManagement() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState(null)
  const [formData, setFormData] = useState({ username: '', password: '', fullName: '', role: 'staff' })
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [employeeToDelete, setEmployeeToDelete] = useState(null)

  useEffect(() => {
    loadEmployees()
  }, [searchTerm, filterRole])

  const loadEmployees = async () => {
    setLoading(true)
    try {
      const params = {
        pageSize: 100
      }
      if (searchTerm) {
        params.searchString = searchTerm
      }
      if (filterRole !== 'all') {
        params.role = filterRole
      }
      const response = await userService.getUsers(params)
      setEmployees(response.data || [])
      setError('')
    } catch (err) {
      // Kiểm tra nếu lỗi 403 (Forbidden) - user không phải admin
      if (err.status === 403) {
        setError('Bạn không có quyền truy cập chức năng này. Chỉ quản trị viên mới có thể quản lý nhân viên.')
        showNotification('Bạn không có quyền truy cập. Chỉ quản trị viên mới có thể quản lý nhân viên.', 'warning')
      } else {
        setError(err.message || 'Không thể tải danh sách nhân viên')
        if (err.status !== 403) {
          showNotification(err.message || 'Không thể tải danh sách nhân viên', 'error')
        }
      }
      console.error('Error loading employees:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = () => {
    setEditingEmployee(null)
    setFormData({ username: '', password: '', fullName: '', role: 'staff' })
    setShowModal(true)
  }

  const handleEdit = (employee) => {
    setEditingEmployee(employee)
    setFormData({ 
      username: employee.username || '', 
      password: '', // Reset password when editing
      fullName: employee.fullName || '', 
      role: employee.role || 'staff' 
    })
    setShowModal(true)
  }

  const handleDelete = (id) => {
    setEmployeeToDelete(id)
    setShowDeleteConfirm(true)
  }

  const confirmDelete = async () => {
    if (!employeeToDelete) return
    
    try {
      await userService.deleteUser(employeeToDelete)
      await loadEmployees()
      showNotification('Xóa nhân viên thành công', 'success')
      setShowDeleteConfirm(false)
      setEmployeeToDelete(null)
    } catch (err) {
      showNotification(err.message || 'Không thể xóa nhân viên', 'error')
      setShowDeleteConfirm(false)
      setEmployeeToDelete(null)
    }
  }

  const handleSave = async () => {
    if (!formData.username || (!editingEmployee && !formData.password)) {
      showNotification('Vui lòng điền đầy đủ thông tin', 'warning')
      return
    }

    try {
      if (editingEmployee) {
        const updateData = {
          username: formData.username,
          fullName: formData.fullName,
          role: formData.role
        }
        // Chỉ cập nhật password nếu có nhập mới
        if (formData.password) {
          updateData.password = formData.password
        }
        await userService.updateUser(editingEmployee.userId, updateData)
      } else {
        await userService.createUser(formData)
      }
      
      setShowModal(false)
      await loadEmployees()
      showNotification(editingEmployee ? 'Cập nhật nhân viên thành công' : 'Tạo nhân viên thành công', 'success')
    } catch (err) {
      showNotification(err.message || 'Không thể lưu nhân viên', 'error')
    }
  }

  return (
    <div className="management-page">
      <div className="page-header">
        <h1>Quản lý nhân viên</h1>
        <button className="btn-primary" onClick={handleAdd}>+ Thêm nhân viên</button>
      </div>

      {error && <div className="error-message" style={{ margin: '10px 0', padding: '10px', background: '#fee', color: '#c33' }}>{error}</div>}

      <div className="toolbar">
        <div className="search-box">
          <input
            type="text"
            placeholder="Tìm kiếm theo tên đăng nhập, tên đầy đủ..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="filter-box">
          <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
            <option value="all">Tất cả vai trò</option>
            <option value="admin">Quản trị viên</option>
            <option value="staff">Nhân viên</option>
          </select>
        </div>
      </div>

      {loading && <div style={{ padding: '20px', textAlign: 'center' }}>Đang tải...</div>}

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên đăng nhập</th>
              <th>Tên đầy đủ</th>
              <th>Vai trò</th>
              <th>Ngày tạo</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 && !loading ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                  Không có nhân viên nào
                </td>
              </tr>
            ) : (
              employees.map(employee => (
                <tr key={employee.userId}>
                  <td>{employee.userId}</td>
                  <td>{employee.username}</td>
                  <td>{employee.fullName || '-'}</td>
                  <td><span className={`status-badge ${employee.role === 'admin' ? 'active' : 'normal'}`}>{employee.role === 'admin' ? 'Quản trị viên' : 'Nhân viên'}</span></td>
                  <td>{employee.createdAt ? new Date(employee.createdAt).toLocaleDateString('vi-VN') : '-'}</td>
                  <td>
                    <button className="btn-edit" onClick={() => handleEdit(employee)}>Sửa</button>
                    <button className="btn-delete" onClick={() => handleDelete(employee.userId)}>Xóa</button>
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
            <h2>{editingEmployee ? 'Sửa nhân viên' : 'Thêm nhân viên'}</h2>
            <div className="form-group">
              <label>Tên đăng nhập</label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                disabled={!!editingEmployee}
                required
              />
            </div>
            <div className="form-group">
              <label>Mật khẩu</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder={editingEmployee ? 'Để trống nếu không đổi mật khẩu' : 'Nhập mật khẩu'}
                required={!editingEmployee}
              />
            </div>
            <div className="form-group">
              <label>Tên đầy đủ</label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Vai trò</label>
              <select value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
                <option value="staff">Nhân viên</option>
                <option value="admin">Quản trị viên</option>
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
            <h2>Xác nhận xóa nhân viên</h2>
            <p>Bạn có chắc chắn muốn xóa nhân viên này? Hành động này không thể hoàn tác.</p>
            <div className="modal-actions">
              <button className="btn-secondary" onClick={() => {
                setShowDeleteConfirm(false)
                setEmployeeToDelete(null)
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

export default EmployeeManagement
