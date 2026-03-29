import express from 'express';
import upload from '../../middleware/multer.js'; // Import your centralized upload middleware
import { 
  activateProduct,
  createProduct, 
  deactivateProduct, 
  deleteProduct, 
  getAllBrands, 
  getAllCategories, 
  getProductById, 
  getProducts, 
  getProductsByCategory, 
  getRelatedProducts, 
  removeProductImages, 
  toggleProductStatus, 
  updateProduct, 
} from '../../controller/adminPanal/productController.js';

const router = express.Router();

// Routes - Use the centralized upload middleware
router.post('/Product', upload.array('product_images', 5), createProduct);
router.get('/Products', getProducts);
router.get('/products/:id', getProductById);
router.put('/product/:id', upload.array('product_images', 5), updateProduct);
router.delete('/product/:id', deleteProduct);
router.get('/brands', getAllBrands);
router.get('/category', getAllCategories);
router.delete('/products/:productId/images', removeProductImages);
router.get("/category/:categoryId", getProductsByCategory);
router.get("/products/:id/related", getRelatedProducts);
router.patch('/product/:id/activate', activateProduct);
router.patch('/product/:id/deactivate', deactivateProduct);
router.patch('/product/:id/status', toggleProductStatus);

export default router;