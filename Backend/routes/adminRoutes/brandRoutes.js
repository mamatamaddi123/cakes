import express from 'express';
import { createBrand, deleteBrand, getAllBrands, getBrandById, getBrandsWithStats, updateBrand, updateBrandStatus } from '../../controller/adminPanal/brandController.js';

const router = express.Router();

router.get('/get', getAllBrands);
router.get('/stats', getBrandsWithStats);
router.get('/:id', getBrandById);
router.post('/add', createBrand);
router.put('/:id', updateBrand);
router.delete('/:id', deleteBrand);
router.put('/:id/status', updateBrandStatus);

export default router;