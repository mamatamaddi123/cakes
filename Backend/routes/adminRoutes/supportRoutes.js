import express from 'express';
import { getAllTickets, getTicketById, updateTicketStatus } from '../../controller/adminPanal/supportController.js';



const router = express.Router();

router.get('/ticket', getAllTickets);
router.get('/ticket/:id', getTicketById);
router.put('/ticket/:id/status', updateTicketStatus);

export default router;