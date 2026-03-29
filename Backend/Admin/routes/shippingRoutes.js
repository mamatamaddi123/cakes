import express from 'express';
import {
  getAllShippingMethods,
  getShippingMethodById,
  createShippingMethod,
  updateShippingMethod,
  deleteShippingMethod
} from '../controllers/shippingController.js';

const router = express.Router();

router.get('/shipping', getAllShippingMethods);
router.get('/shipping/:id', getShippingMethodById);
router.post('/shippingCreate', createShippingMethod);
router.put('/shipping/:id', updateShippingMethod);
router.delete('/shipping/:id', deleteShippingMethod);

export default router;