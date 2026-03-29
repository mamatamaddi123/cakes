import express from 'express';
import {
  getAllPages,
  getPageById,
  createPage,
  updatePage,
  deletePage
} from '../controllers/contentController.js';

const router = express.Router();

router.get('/content', getAllPages);
router.get('/content/:id', getPageById);
router.post('/contentcreate', createPage);
router.put('/content/:id', updatePage);
router.delete('/content/:id', deletePage);

export default router;