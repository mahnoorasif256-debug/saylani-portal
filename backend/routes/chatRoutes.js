import { Router } from 'express';
import {
  deleteMessage,
  getMessages,
  sendMessage,
} from '../controllers/chatController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getMessages);
router.post('/', sendMessage);
router.delete('/:id', deleteMessage);

export default router;
