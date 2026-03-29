import express from "express";
import {
  getAllOrdersForAdmin,
  getDashboardStats,
  getOrderByIdForAdmin,
  updateOrderStatus,
  getNewOrders,
  getOrdersByStatus,
  bulkUpdateOrderStatus,
  getOrderStatusTimeline,
  getTodayOrdersByStatus,
  getOrderWorkflow, // Add this
  moveToNextStatus, // Add this
  bulkMoveToNextStatus, // Add this
  assignDeliveryBoy,
} from "../../controller/adminPanal/adminorderController.js";

const router = express.Router();

// Admin order routes
router.get("/orders", getAllOrdersForAdmin);
router.get("/orders/new", getNewOrders);
router.get("/orders/today/:status", getTodayOrdersByStatus);
router.get("/orders/status/:status", getOrdersByStatus); // This is IMPORTANT for your frontend
router.get("/orders/:id", getOrderByIdForAdmin);
router.get("/orders/:id/timeline", getOrderStatusTimeline);
router.put("/orders/:id", updateOrderStatus);
router.put("/orders/:id/assign", assignDeliveryBoy);
router.put("/orders/:id/next", moveToNextStatus); // New route
router.put("/orders/bulk/status", bulkUpdateOrderStatus);
router.put("/orders/bulk/next", bulkMoveToNextStatus); // New route
router.get("/workflow", getOrderWorkflow); // New route
router.get("/stats", getDashboardStats);

export default router;
