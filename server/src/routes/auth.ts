import express from 'express';
import { demoLogin, getProfile, login, updateProfile } from '../controllers/auth.controller';
import { authMiddleware } from '../middleware/auth';
import { wrap } from '../middleware/errors';

const router = express.Router();

router.post('/login', wrap(login));
router.post('/demo', wrap(demoLogin));
router.get('/profile', authMiddleware, wrap(getProfile));
router.patch('/profile', authMiddleware, wrap(updateProfile));

export default router;
