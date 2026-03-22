import { Router } from 'express';
import { authMiddleware } from '../../middleware/authMiddleware';
import * as videoController from './video.controller';

const router = Router();

router.get('/:videoId', authMiddleware, videoController.getVideo);

export default router;
