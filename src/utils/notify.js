// Helper function để thay thế alert() bằng notification
import { showNotification } from '../components/Notification'

export const notify = {
  success: (message) => showNotification(message, 'success'),
  error: (message) => showNotification(message, 'error'),
  warning: (message) => showNotification(message, 'warning'),
  info: (message) => showNotification(message, 'info'),
}

// Export default để dễ import
export default notify

