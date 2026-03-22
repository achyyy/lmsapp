import { createError } from '../../middleware/errorHandler';
import * as repo from './subject.repository';
import {
  getFlatVideoList,
  isVideoLocked,
} from '../../utils/ordering';
import { prisma } from '../../config/db';

export async function listSubjects(page: number, pageSize: number, q?: string) {
  return repo.getPublishedSubjects(page, pageSize, q);
}

export async function getSubject(id: number) {
  const subject = await repo.getSubjectById(id);
  if (!subject) throw createError('Subject not found.', 404);
  return subject;
}

export async function getSubjectTree(subjectId: number, userId: number) {
  const subject = await repo.getSubjectTree(subjectId);
  if (!subject) throw createError('Subject not found.', 404);

  const flat = await getFlatVideoList(subjectId);

  // Get all progress for this user in this subject in one query
  const allVideoIds = flat.map((v) => v.id);
  const progressRecords = await prisma.videoProgress.findMany({
    where: { userId, videoId: { in: allVideoIds } },
    select: { videoId: true, isCompleted: true },
  });
  const progressMap = new Map(
    progressRecords.map((p) => [p.videoId, p.isCompleted])
  );

  // Annotate each video with is_completed and locked
  const sections = subject.sections.map((section) => ({
    ...section,
    id: section.id.toString(),
    videos: section.videos.map((video) => {
      const flatIdx = flat.findIndex((v) => v.id === video.id);
      const prevId = flatIdx > 0 ? flat[flatIdx - 1].id : null;
      const locked = prevId !== null && !progressMap.get(prevId);
      const isCompleted = progressMap.get(video.id) ?? false;
      return {
        ...video,
        id: video.id.toString(),
        is_completed: isCompleted,
        locked,
      };
    }),
  }));

  return { ...subject, id: subject.id.toString(), sections };
}

export async function getFirstUnlockedVideo(subjectId: number, userId: number) {
  const flat = await getFlatVideoList(subjectId);
  if (flat.length === 0) throw createError('This subject has no videos.', 404);

  for (const video of flat) {
    const { locked } = await isVideoLocked(flat, video.id, userId);
    if (!locked) return { videoId: video.id };
  }

  // All locked (edge case) — return first video anyway
  return { videoId: flat[0].id };
}
