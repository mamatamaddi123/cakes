import express from 'express';
import db from '../../db/config.js'; // Add your db import
import { calculateOrderSummary, calculateProductDiscount, getCartWithProductDiscounts, getUserOrdersWithDetails } from '../../controller/adminPanal/productdiscountController.js';


const router = express.Router();

// Fix 1: Corrected endpoint paths
router.get('/:productId', async (req, res) => {
  try {
    const productId = req.params.productId;
    const [products] = await db.query(
      'SELECT * FROM pooja_products WHERE product_id = ?',
      [productId]
    );
    
    if (products.length === 0) {
      return res.status(404).json({ success: false, error: 'Product not found' });
    }
    
    const discountInfo = calculateProductDiscount(products[0]);
    res.json({ success: true, ...discountInfo });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Fix 2: Match frontend endpoint structure
router.get('/cart/:userId', async (req, res) => {
  try {
    const items = await getCartWithProductDiscounts(req.params.userId);
    res.json({ success: true, items });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Fix 3: This should match what frontend expects
router.post('/cart/:userId/apply-coupon', async (req, res) => {
  try {
    const { userId } = req.params;
    const { couponCode } = req.body;
    
    const result = await calculateOrderSummary(userId, couponCode);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json({ success: false, error: result.error });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/user/:userId/detailed', getUserOrdersWithDetails);

export default router;