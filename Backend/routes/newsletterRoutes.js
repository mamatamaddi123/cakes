import express from 'express';
import { subscribeNewsletter } from '../controller/newsletterController.js';

const router = express.Router();

router.post('/subscribes', subscribeNewsletter);

export default router;
