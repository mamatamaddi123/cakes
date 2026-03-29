import express from 'express';
import { calculateOrderTax, createTax, deleteTax, getAllTaxes, getApplicableTaxes, getTaxById, updateTax } from '../../controller/adminPanal/taxesController.js';

const router = express.Router();

// Corrected routes to match frontend expectations
router.get('/', getAllTaxes);           // GET /api/taxes
router.get('/:id', getTaxById);         // GET /api/taxes/:id
router.post('/', createTax);            // POST /api/taxes
router.put('/:id', updateTax);          // PUT /api/taxes/:id
router.delete('/:id', deleteTax); 
router.post('/applicable', getApplicableTaxes);  // POST /api/taxes/applicable
router.post('/calculate', calculateOrderTax);  

export default router;