import express from "express";
import {
  searchProductsForPOS,
  createStoreOrder,
  getStoreBills,
  searchCustomer,
} from "../../controller/adminPanal/storeBillingController.js";
import { authenticateAdminJWT } from "../../middleware/auth.js";

const router = express.Router();

router.use(authenticateAdminJWT);

router.get("/products/search", searchProductsForPOS);
router.get("/customer/search", searchCustomer);
router.post("/create", createStoreOrder);
router.get("/bills", getStoreBills);

export default router;
