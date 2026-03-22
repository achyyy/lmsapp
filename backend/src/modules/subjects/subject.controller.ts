import { Request, Response } from 'express';
import * as subjectService from './subject.service';

export async function listSubjects(req: Request, res: Response): Promise<void> {
  const page = Math.max(1, parseInt(req.query.page as string || '1'));
  const pageSize = Math.min(50, Math.max(1, parseInt(req.query.pageSize as string || '12')));
  const q = req.query.q as string | undefined;

  const result = await subjectService.listSubjects(page, pageSize, q);
  res.status(200).json({ status: 'ok', data: result });
}

export async function getSubject(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.subjectId, 10);
  const subject = await subjectService.getSubject(id);
  res.status(200).json({ status: 'ok', data: subject });
}

export async function getSubjectTree(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.subjectId, 10);
  const userId = req.user!.userId;
  const tree = await subjectService.getSubjectTree(id, userId);
  res.status(200).json({ status: 'ok', data: tree });
}

export async function getFirstVideo(req: Request, res: Response): Promise<void> {
  const id = parseInt(req.params.subjectId, 10);
  const userId = req.user!.userId;
  const result = await subjectService.getFirstUnlockedVideo(id, userId);
  res.status(200).json({ status: 'ok', data: result });
}
