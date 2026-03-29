// routes/shippingRoutes.js
import express from 'express';
import { calculateShipping, createShippingMethod, deleteShippingMethod, getAllShippingMethods, getShippingMethodById, updateShippingMethod } from '../../controller/adminPanal/shippingController.js';


const router = express.Router();

router.get('/shipping-methods', getAllShippingMethods);
router.post('/shipping-methods', createShippingMethod);
router.get('/shipping-methods/:id', getShippingMethodById);
router.put('/shipping-methods/:id', updateShippingMethod);
router.delete('/shipping-methods/:id', deleteShippingMethod);
router.post('/shipping-methods/calculate', calculateShipping);

export default router;