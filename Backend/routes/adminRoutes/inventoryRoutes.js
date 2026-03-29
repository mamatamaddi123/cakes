import express from 'express';
import { getInventoryLogs, updateInventoryStock } from '../../controller/adminPanal/inventoryController.js';



const router = express.Router();

router.get('/logs', getInventoryLogs);
router.post('/update', updateInventoryStock);

export default router;
