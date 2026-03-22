import { Request, Response } from 'express';
import { z } from 'zod';
import * as progressRepo from './progress.repository';
import { prisma } from '../../config/db';

const updateProgressSchema = z.object({
  lastPositionSeconds: z.number().int().min(0),
  isCompleted: z.boolean().optional().default(false),
});

export async function getVideoProgress(req: Request, res: Response): Promise<void> {
  const videoId = parseInt(req.params.videoId, 10);
  const userId = req.user!.userId;
  const data = await progressRepo.getVideoProgress(userId, videoId);
  res.status(200).json({ status: 'ok', data });
}

export async function updateVideoProgress(req: Request, res: Response): Promise<void> {
  const parsed = updateProgressSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ status: 'error', errors: parsed.error.flatten().fieldErrors });
    return;
  }

  const videoId = parseInt(req.params.videoId, 10);
  const userId = req.user!.userId;
  const { lastPositionSeconds, isCompleted } = parsed.data;

  // Get video's duration for capping
  const video = await prisma.video.findUnique({
    where: { id: videoId },
    select: { durationSeconds: true },
  });

  await progressRepo.upsertVideoProgress(
    userId,
    videoId,
    lastPositionSeconds,
    isCompleted,
    video?.durationSeconds ?? null
  );

  res.status(200).json({ status: 'ok', message: 'Progress updated.' });
}

export async function getSubjectProgress(req: Request, res: Response): Promise<void> {
  const subjectId = parseInt(req.params.subjectId, 10);
  const userId = req.user!.userId;
  const data = await progressRepo.getSubjectProgress(userId, subjectId);
  res.status(200).json({ status: 'ok', data });
}
