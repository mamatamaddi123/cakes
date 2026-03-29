import express from 'express';
import {
  getAllTaxes,
  getTaxById,
  createTax,
  updateTax,
  deleteTax
} from '../controllers/taxesController.js';

const router = express.Router();

router.get('/taxes', getAllTaxes);
router.get('/taxes:id', getTaxById);
router.post('/taxesCreate', createTax);
router.put('/taxes/:id', updateTax);
router.delete('/taxes/:id', deleteTax);

export default router;