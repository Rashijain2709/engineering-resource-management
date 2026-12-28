import express from 'express';
import { getAllEngineers, getEngineerCapacity } from '../controllers/engineer.controller';
import { authMiddleware, requireManager } from '../middleware/auth';
import { wrap } from '../middleware/errors';

const router = express.Router();
router.use(authMiddleware);

router.get('/', requireManager, wrap(getAllEngineers));
router.get('/:id/capacity', wrap(getEngineerCapacity));

export default router;
