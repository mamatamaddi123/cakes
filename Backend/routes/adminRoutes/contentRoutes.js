import express from 'express';
import { createPage, deletePage, getAllPages, getPageById, updatePage } from '../../controller/adminPanal/contentController.js';



const router = express.Router();

router.get('/content', getAllPages);
router.get('/content/:id', getPageById);
router.post('/contentcreate', createPage);
router.put('/content/:id', updatePage);
router.delete('/content/:id', deletePage);

export default router;