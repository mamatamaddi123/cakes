import express from 'express';
import {authenticateAdminJWT} from "../../middleware/auth.js"
import { 
  getAdminNotifications, 
  getNotificationCount, 
  markNotificationAsRead, 
  markAllNotificationsAsRead,
  deleteNotification,
  deleteAllNotifications 
} from '../../controller/adminPanal/notificationController.js'; // Fixed path

const router = express.Router();

// All routes require admin authentication
router.use(authenticateAdminJWT);

// Get all notifications
router.get('/get', getAdminNotifications);

// Get notification count (for badge)
router.get('/count', getNotificationCount);

// Mark notification as read
router.put('/:id/read', markNotificationAsRead);

// Mark all notifications as read
router.put('/read-all', markAllNotificationsAsRead);

// Delete a notification
router.delete('/:id', deleteNotification);

// Delete all notifications
router.delete('/all', deleteAllNotifications);

export default router;