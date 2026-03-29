import express from "express";
import {
  getAllDeliveryBoys,
  addDeliveryBoy,
  updateDeliveryBoy,
  getDeliveryBoyReport,
} from "../../controller/adminPanal/deliveryBoyController.js";

const router = express.Router();

router.get("/all", getAllDeliveryBoys);
router.post("/add", addDeliveryBoy);
router.put("/update/:id", updateDeliveryBoy);
router.get("/report", getDeliveryBoyReport);

export default router;
