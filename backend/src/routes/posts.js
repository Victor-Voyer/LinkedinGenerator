import { Router } from 'express';
import {
  listPosts,
  getPost,
  ratePost,
  toggleFavorite,
  deletePost,
  getStats,
} from '../controllers/postsController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

router.get('/stats', authMiddleware, getStats);
router.get('/', authMiddleware, listPosts);
router.get('/:id', authMiddleware, getPost);
router.patch('/:id/rate', authMiddleware, ratePost);
router.patch('/:id/favorite', authMiddleware, toggleFavorite);
router.delete('/:id', authMiddleware, deletePost);

export default router;
