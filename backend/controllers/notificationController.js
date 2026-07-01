const Notification = require('../models/Notification');

// @desc    Get all notifications for logged in user
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res) => {
  try {
    const userRole = req.user.role;
    const userId = req.user._id;

    // Find notifications targetting this user directly, their specific role, or everyone (All)
    const notifications = await Notification.find({
      $or: [
        { targetUser: userId },
        { targetRole: userRole },
        { targetRole: 'All' }
      ]
    }).sort({ createdAt: -1 }).limit(30);

    // Map through notifications and mark if the current user has read it
    const formattedNotifications = notifications.map(notif => ({
      _id: notif._id,
      message: notif.message,
      type: notif.type,
      createdAt: notif.createdAt,
      read: notif.readUsers.includes(userId)
    }));

    res.json({ success: true, count: formattedNotifications.length, data: formattedNotifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark a notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markNotificationRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    // Add user to readUsers list if not already there
    if (!notification.readUsers.includes(req.user._id)) {
      notification.readUsers.push(req.user._id);
      await notification.save();
    }

    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
const markAllRead = async (req, res) => {
  try {
    const userRole = req.user.role;
    const userId = req.user._id;

    const notifications = await Notification.find({
      $or: [
        { targetUser: userId },
        { targetRole: userRole },
        { targetRole: 'All' }
      ]
    });

    for (let notif of notifications) {
      if (!notif.readUsers.includes(userId)) {
        notif.readUsers.push(userId);
        await notif.save();
      }
    }

    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getNotifications,
  markNotificationRead,
  markAllRead,
};
