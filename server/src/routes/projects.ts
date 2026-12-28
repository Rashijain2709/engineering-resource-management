import express from 'express';
import {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
} from '../controllers/project.controller';
import { authMiddleware, requireManager } from '../middleware/auth';
import { wrap } from '../middleware/errors';

const router = express.Router();
router.use(authMiddleware);

router.get('/', wrap(getAllProjects));
router.get('/:id', wrap(getProjectById));
router.post('/', requireManager, wrap(createProject));
router.patch('/:id', requireManager, wrap(updateProject));

export default router;
