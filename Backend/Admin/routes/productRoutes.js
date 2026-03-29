import express from 'express';
import multer from 'multer';
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getAllBrands,
  getAllCategories
 } from "../controllers/productController.js"

const router = express.Router();

// multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/products'),
  filename: (req, file, cb) => {
    const ext = file.originalname.split('.').pop();
    cb(null, `${Date.now()}-${Math.random().toString(36).substring(2)}.${ext}`);
  }
});
const upload = multer({ storage });

// Routes
router.post('/addProduct', upload.array('product_images', 5), createProduct);
router.get('/getProducts', getProducts);
router.get('/product/:id', getProductById);
router.put('/product/:id', upload.array('product_images', 5), updateProduct);
router.delete('/product/:id', deleteProduct);

router.get('/brands', getAllBrands);
router.get('/category', getAllCategories); 

export default router;
