import express from "express";
import {
  getAssignedOrders,
  markOutForDelivery,
  markDelivered,
  getDeliveryHistory,
  getDeliveryStats,
} from "../controller/deliveryBoyTaskController.js";
import { authenticateAdminJWT } from "../middleware/auth.js";

const router = express.Router();

// Middleware to ensure it's a delivery boy
const isDeliveryBoy = (req, res, next) => {
  if (
    req.admin.role !== "delivery_boy" &&
    req.admin.role !== "admin" &&
    req.admin.role !== "super_admin"
  ) {
    return res
      .status(403)
      .json({ success: false, message: "Access denied. Delivery boy only." });
  }
  next();
};

router.use(authenticateAdminJWT);
router.use(isDeliveryBoy);

router.get("/assigned", getAssignedOrders);
router.put("/out-for-delivery/:id", markOutForDelivery);
router.put("/delivered/:id", markDelivered);
router.get("/history", getDeliveryHistory);
router.get("/stats", getDeliveryStats);

export default router;
