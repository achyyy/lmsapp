import { Router } from 'express';
import { authMiddleware } from '../../middleware/authMiddleware';
import * as progressController from './progress.controller';

const router = Router();

router.get('/subjects/:subjectId', authMiddleware, progressController.getSubjectProgress);
router.get('/videos/:videoId', authMiddleware, progressController.getVideoProgress);
router.post('/videos/:videoId', authMiddleware, progressController.updateVideoProgress);

export default router;
