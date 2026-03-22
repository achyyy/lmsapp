import { Router } from 'express';
import { authMiddleware } from '../../middleware/authMiddleware';
import * as subjectController from './subject.controller';

const router = Router();

// Public
router.get('/', subjectController.listSubjects);
router.get('/:subjectId', subjectController.getSubject);

// Auth-required
router.get('/:subjectId/tree', authMiddleware, subjectController.getSubjectTree);
router.get('/:subjectId/first-video', authMiddleware, subjectController.getFirstVideo);

export default router;
