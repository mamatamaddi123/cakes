import express from 'express';
import { addToWishlist, getWishlist, removeFromWishlist } from '../controller/wishlistController.js';

const router = express.Router();

router.get('/:userId', getWishlist);
router.post('/wishlistadd', addToWishlist);
router.delete('/remove/:wishlistId', removeFromWishlist);

export default router;
