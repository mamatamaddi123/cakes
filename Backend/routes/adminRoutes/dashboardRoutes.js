import express from 'express';
import { getDashboardMetrics, getSalesReport, getTopProductsReport } from '../../controller/adminPanal/dashboardController.js';



const router = express.Router();

router.get('/metrics', getDashboardMetrics);
router.get('/sales', getSalesReport);
router.get('/top-products', getTopProductsReport);

export default router;