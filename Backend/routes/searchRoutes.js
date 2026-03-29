// src/routes/searchRoutes.js
import express from 'express';
import { getCategoryById, getProductById, getSearchSuggestions, searchProducts } from '../controller/searchController.js';


const router = express.Router();

router.get('/', searchProducts);              // 🔍 /api/search?query=milk&category=1
router.get('/suggestions', getSearchSuggestions); // 🔍 /api/search/suggestions?query=mi
router.get('/product/:id', getProductById);   // 📦 /api/search/product/4
router.get('/category/:id', getCategoryById); // 🗂️ /api/search/category/1

export default router;