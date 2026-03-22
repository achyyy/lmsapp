import { prisma } from '../../config/db';

export async function getVideoProgress(userId: number, videoId: number) {
  const prog = await prisma.videoProgress.findUnique({
    where: { userId_videoId: { userId, videoId } },
    select: { lastPositionSeconds: true, isCompleted: true },
  });
  return prog ?? { lastPositionSeconds: 0, isCompleted: false };
}

export async function upsertVideoProgress(
  userId: number,
  videoId: number,
  lastPositionSeconds: number,
  isCompleted: boolean,
  durationSeconds: number | null
) {
  const cappedPosition = Math.max(
    0,
    durationSeconds !== null ? Math.min(lastPositionSeconds, durationSeconds) : lastPositionSeconds
  );

  const now = new Date();
  const completedAt = isCompleted ? now : undefined;

  await prisma.videoProgress.upsert({
    where: { userId_videoId: { userId, videoId } },
    create: {
      userId,
      videoId,
      lastPositionSeconds: cappedPosition,
      isCompleted,
      completedAt: isCompleted ? now : null,
    },
    update: {
      lastPositionSeconds: cappedPosition,
      isCompleted,
      completedAt: isCompleted ? completedAt : undefined,
    },
  });
}

export async function getSubjectProgress(userId: number, subjectId: number) {
  // Count all videos in subject
  const sections = await prisma.section.findMany({
    where: { subjectId },
    select: {
      videos: {
        select: { id: true },
      },
    },
  });
  const allVideoIds = sections.flatMap((s) => s.videos.map((v) => v.id));
  const totalVideos = allVideoIds.length;

  if (totalVideos === 0) {
    return { totalVideos: 0, completedVideos: 0, percentComplete: 0, lastVideoId: null, lastPositionSeconds: null };
  }

  const completedRecords = await prisma.videoProgress.findMany({
    where: {
      userId,
      videoId: { in: allVideoIds },
      isCompleted: true,
    },
    select: { videoId: true },
  });
  const completedVideos = completedRecords.length;

  // Find last watched (most recently updated)
  const lastRecord = await prisma.videoProgress.findFirst({
    where: { userId, videoId: { in: allVideoIds } },
    orderBy: { updatedAt: 'desc' },
    select: { videoId: true, lastPositionSeconds: true },
  });

  return {
    totalVideos,
    completedVideos,
    percentComplete: Math.round((completedVideos / totalVideos) * 100),
    lastVideoId: lastRecord?.videoId.toString() ?? null,
    lastPositionSeconds: lastRecord?.lastPositionSeconds ?? null,
  };
}
