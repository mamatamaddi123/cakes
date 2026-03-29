import express from 'express';
import { getAllOrders, getOrderById,getUserOrdersWithDetails,updateOrder } from '../../controller/adminPanal/ordersController.js';


const router = express.Router();

// CRUD Routes
router.get('/orders', getAllOrders);
router.get('/orders/:id', getOrderById);
router.put('/orders/:id', updateOrder);
// routes/orderRoutes.js - Add this route
router.get('/user/:userId/detailed', getUserOrdersWithDetails);

export default router;
