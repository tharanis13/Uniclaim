const Notification = require('../models/Notification');

class NotificationService {
  // Create a new notification
  static async createNotification(userId, title, message, type = 'info', link = null) {
    try {
      const notification = await Notification.create({
        user: userId,
        title,
        message,
        type,
        link,
        read: false
      });
      
      // Here you would integrate with:
      // - Email (nodemailer)
      // - Web Push (web-push library)
      // - SMS (Twilio)
      // - In-app notifications (Socket.IO)
      
      return notification;
    } catch (error) {
      console.error('Error creating notification:', error);
    }
  }

  // Get user's notifications
  static async getUserNotifications(userId, limit = 20) {
    return await Notification.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(limit);
  }

  // Mark notification as read
  static async markAsRead(notificationId, userId) {
    return await Notification.findOneAndUpdate(
      { _id: notificationId, user: userId },
      { read: true },
      { new: true }
    );
  }

  // Mark all as read
  static async markAllAsRead(userId) {
    return await Notification.updateMany(
      { user: userId, read: false },
      { read: true }
    );
  }

  // Get unread count
  static async getUnreadCount(userId) {
    return await Notification.countDocuments({ 
      user: userId, 
      read: false 
    });
  }
}

module.exports = NotificationService;