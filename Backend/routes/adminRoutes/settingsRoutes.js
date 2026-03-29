import express from "express";
import upload from "../../middleware/multer.js";
import {
  getCompanySettings,
  updateCompanySettings,
} from "../../controller/adminPanal/settingsController.js";

const router = express.Router();

router.get("/", getCompanySettings);
router.put("/", upload.single("logo"), updateCompanySettings);

export default router;
