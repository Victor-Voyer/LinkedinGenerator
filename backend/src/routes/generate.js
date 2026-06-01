import { Router } from 'express';
import { generate, regenerate } from '../controllers/generateController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';
import { generateLimiter } from '../middlewares/rateLimit.js';

const router = Router();

router.post('/', authMiddleware, generateLimiter, generate);
router.post('/regenerate', authMiddleware, generateLimiter, regenerate);

export default router;
