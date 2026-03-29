import express from 'express';
import { addToCart, applyCouponToCart, clearCart, getCart, getCartWithDiscounts, removeFromCart, updateQuantity } from '../controller/cartController.js';

const router = express.Router();

router.get('/:userId', getCart);
router.post('/add', addToCart);
router.delete('/:cartId', removeFromCart);
router.put("/update/:cartId", updateQuantity);
router.delete("/clear/:userId", clearCart); 
router.get('/:userId/discounts', getCartWithDiscounts);      // Get cart with product discounts
router.post('/apply-coupon', applyCouponToCart);   

export default router;
