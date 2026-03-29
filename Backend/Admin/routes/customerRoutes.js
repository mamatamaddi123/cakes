import express from 'express';
import {
  getAllCustomers,
  getCustomerById,
  deleteCustomer
} from '../controllers/customerController.js';

const router = express.Router();

router.get('/customers', getAllCustomers);
router.get('/customers/:id', getCustomerById);
router.delete('/customers/:id', deleteCustomer);

export default router;