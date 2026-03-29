// routes/adminRoutes/dealsRoutes.js
import express from 'express';
import upload from '../../middleware/multer.js';
import { getDeals, createDeal, updateDeal, deleteDeal } from '../../controller/adminPanal/dealsController.js';

const router = express.Router();

// GET all deal products
router.get('/get', getDeals);

// POST create a new deal product
router.post('/create', upload.array('images', 10), createDeal);

// PUT update a deal product
router.put('/:id', upload.array('images', 10), updateDeal);

// DELETE a deal product
router.delete('/:id', deleteDeal);

export default router;
