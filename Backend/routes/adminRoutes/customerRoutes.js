import express from "express";
import {
  createCustomer,
  deleteCustomer,
  getAllCustomers,
  getCustomerById,
  updateCustomer,
} from "../../controller/adminPanal/customerController.js";

const router = express.Router();

router.get("/customers", getAllCustomers);
router.get("/customers/:id", getCustomerById);
router.post("/customers/add", createCustomer);
router.put("/customers/update/:id", updateCustomer);
router.delete("/customers/:id", deleteCustomer);

export default router;
