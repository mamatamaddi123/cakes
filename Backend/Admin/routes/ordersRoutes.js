// routes/orders.route.js - ES6 routing
import express from 'express';
import {
 
  getOrders,
  getOrderById,
  updateOrder
  
} from '../controllers/ordersController.js';

const router = express.Router();

// CRUD Routes

router.get('/orders', getOrders);
router.get('/orders/:id', getOrderById);
router.put('/orders/:id', updateOrder);


export default router;
