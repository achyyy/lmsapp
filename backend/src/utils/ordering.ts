import { prisma } from '../config/db';

// A flat representation of a video in global subject order
export interface FlatVideo {
  id: number;
  sectionId: number;
  sectionOrderIndex: number;
  orderIndex: number;
}

/**
 * Fetches all videos for a subject, ordered globally by
 * (section.order_index ASC, video.order_index ASC).
 */
export async function getFlatVideoList(subjectId: number): Promise<FlatVideo[]> {
  const sections = await prisma.section.findMany({
    where: { subjectId },
    orderBy: { orderIndex: 'asc' },
    include: {
      videos: {
        orderBy: { orderIndex: 'asc' },
        select: { id: true, orderIndex: true, sectionId: true },
      },
    },
  });

  const flat: FlatVideo[] = [];
  for (const section of sections) {
    for (const video of section.videos) {
      flat.push({
        id: video.id,
        sectionId: video.sectionId,
        sectionOrderIndex: section.orderIndex,
        orderIndex: video.orderIndex,
      });
    }
  }
  return flat;
}

export function getPreviousVideoId(
  flat: FlatVideo[],
  videoId: number
): number | null {
  const idx = flat.findIndex((v) => v.id === videoId);
  if (idx <= 0) return null;
  return flat[idx - 1].id;
}

export function getNextVideoId(
  flat: FlatVideo[],
  videoId: number
): number | null {
  const idx = flat.findIndex((v) => v.id === videoId);
  if (idx === -1 || idx === flat.length - 1) return null;
  return flat[idx + 1].id;
}

/**
 * A video is locked if the previous video in the global sequence
 * has not been completed by the user.
 */
export async function isVideoLocked(
  flat: FlatVideo[],
  videoId: number,
  userId: number
): Promise<{ locked: boolean; unlockReason?: string; prerequisiteVideoId?: number }> {
  const prevId = getPreviousVideoId(flat, videoId);

  if (prevId === null) {
    return { locked: false };
  }

  const progress = await prisma.videoProgress.findUnique({
    where: { userId_videoId: { userId, videoId: prevId } },
    select: { isCompleted: true },
  });

  if (progress?.isCompleted) {
    return { locked: false };
  }

  return {
    locked: true,
    unlockReason: 'Complete the previous video to unlock this one.',
    prerequisiteVideoId: prevId,
  };
}
