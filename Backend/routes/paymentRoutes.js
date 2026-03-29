import express from 'express';
import { createOrder, getRazorpayConfig, verifyPayment } from '../controller/paymentController.js';


const router = express.Router();

router.post('/create-order', createOrder);
router.get('/config', getRazorpayConfig);
router.post('/verify-payment', verifyPayment);

export default router;
