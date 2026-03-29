import express from 'express';
import { createUnit, deleteUnit, getAllUnits, getUnitById, getUnitStats, updateUnit, updateUnitStatus } from '../../controller/adminPanal/unitsController.js';

const router = express.Router();


router.get('/', getAllUnits);
router.get('/stats', getUnitStats);
router.post('/add', createUnit);
router.get('/:id', getUnitById);
router.put('/:id', updateUnit);
router.patch('/:id/status', updateUnitStatus);
router.delete('/:id', deleteUnit);

export default router;
