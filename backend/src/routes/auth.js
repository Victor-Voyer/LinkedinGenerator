import { Router } from 'express';
import { register, login, me, refresh, updatePassword } from '../controllers/authController.js';
import { authMiddleware } from '../middlewares/authMiddleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);
router.get('/me', authMiddleware, me);
router.patch('/password', authMiddleware, updatePassword);

export default router;
