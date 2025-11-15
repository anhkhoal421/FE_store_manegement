import { useState, useEffect } from 'react'
import './Notification.css'

let notificationId = 0
const notifications = []
const listeners = []

export const showNotification = (message, type = 'info', duration = 3000) => {
  const id = notificationId++
  const notification = {
    id,
    message,
    type, // 'success', 'error', 'warning', 'info'
    duration
  }
  notifications.push(notification)
  listeners.forEach(listener => listener([...notifications]))
  
  if (duration > 0) {
    setTimeout(() => {
      removeNotification(id)
    }, duration)
  }
  
  return id
}

export const removeNotification = (id) => {
  const index = notifications.findIndex(n => n.id === id)
  if (index > -1) {
    notifications.splice(index, 1)
    listeners.forEach(listener => listener([...notifications]))
  }
}

export const clearNotifications = () => {
  notifications.length = 0
  listeners.forEach(listener => listener([]))
}

function NotificationContainer() {
  const [notificationsList, setNotificationsList] = useState([])

  useEffect(() => {
    const listener = (newNotifications) => {
      setNotificationsList(newNotifications)
    }
    listeners.push(listener)
    setNotificationsList([...notifications])
    
    return () => {
      const index = listeners.indexOf(listener)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }, [])

  return (
    <div className="notification-container">
      {notificationsList.map(notification => (
        <div
          key={notification.id}
          className={`notification notification-${notification.type}`}
          onClick={() => removeNotification(notification.id)}
        >
          <div className="notification-icon">
            {notification.type === 'success' && '✓'}
            {notification.type === 'error' && '✕'}
            {notification.type === 'warning' && '⚠'}
            {notification.type === 'info' && 'ℹ'}
          </div>
          <div className="notification-message">{notification.message}</div>
          <button 
            className="notification-close"
            onClick={(e) => {
              e.stopPropagation()
              removeNotification(notification.id)
            }}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}

export default NotificationContainer

