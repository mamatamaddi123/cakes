import express from 'express';
import { applyCoupon, createDiscount, deleteDiscount, getAllDiscounts, getDiscountById, updateDiscount } from '../../controller/adminPanal/discountsController.js';


const router = express.Router();

// CRUD for Discounts
router.get('/discounts', getAllDiscounts);  
router.get('/discounts/:id', getDiscountById); 
router.post('/discounts', createDiscount);        
router.put('/discounts/:id', updateDiscount);    
router.delete('/discounts/:id', deleteDiscount);  

// Apply coupon to order
router.post('/apply-coupon', applyCoupon);

export default router;
