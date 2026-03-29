import express from 'express';
import { submitContactForm } from '../controller/contactController.js';


const router = express.Router();

router.post('/contact-message', submitContactForm);
export default router;
