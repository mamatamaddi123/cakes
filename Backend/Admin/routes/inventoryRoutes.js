import express from 'express';
import {
  getInventoryLogs,
  updateInventoryStock
} from '../controllers/inventoryController.js';

const router = express.Router();

router.get('/logs', getInventoryLogs);
router.post('/update', updateInventoryStock);

export default router;
