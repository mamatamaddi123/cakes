import express from "express";
import { addCategory, deleteCategory, getAvailableCategories, getCategories, getCategoryById, updateCategory } from "../../controller/adminPanal/categoriesController.js";
import upload from "../../middleware/multer.js";

const router = express.Router();

// Admin APIs
router.get("/admin/categories", getCategories); 
router.post(
  "/admin/categories/add",
  upload.single("image"), 
  addCategory
);
router.get("/admin/categories/:id", getCategoryById);
router.put("/admin/categories/:id", upload.single("image"), updateCategory);
router.delete("/admin/categories/:id", deleteCategory);

// Frontend API (only available categories)
router.get("/categories", getAvailableCategories);

export default router;
