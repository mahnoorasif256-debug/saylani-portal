import { Router } from 'express';
import {
  createItem,
  deleteItem,
  getItems,
  updateItem,
  updateItemStatus,
} from '../controllers/lostFoundController.js';
import { protect } from '../middlewares/authMiddleware.js';
import { uploadSingleImage } from '../middlewares/uploadMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getItems);
router.post('/', uploadSingleImage, createItem);
router.put('/:id', updateItem);
router.patch('/:id/status', updateItemStatus);
router.delete('/:id', deleteItem);

export default router;
