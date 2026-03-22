import { createError } from '../../middleware/errorHandler';
import * as repo from './video.repository';
import {
  getFlatVideoList,
  isVideoLocked,
  getPreviousVideoId,
  getNextVideoId,
} from '../../utils/ordering';

export async function getVideo(videoId: number, userId: number) {
  const video = await repo.getVideoById(videoId);
  if (!video) throw createError('Video not found.', 404);

  const subjectId = video.section.subjectId;
  const flat = await getFlatVideoList(subjectId);

  const [lockInfo, prevId, nextId] = await Promise.all([
    isVideoLocked(flat, videoId, userId),
    Promise.resolve(getPreviousVideoId(flat, videoId)),
    Promise.resolve(getNextVideoId(flat, videoId)),
  ]);

  return {
    id: video.id.toString(),
    title: video.title,
    description: video.description,
    youtubeUrl: video.youtubeUrl,
    orderIndex: video.orderIndex,
    durationSeconds: video.durationSeconds,
    sectionId: video.sectionId.toString(),
    sectionTitle: video.section.title,
    subjectId: subjectId.toString(),
    subjectTitle: video.section.subject.title,
    subjectSlug: video.section.subject.slug,
    previousVideoId: prevId?.toString() ?? null,
    nextVideoId: nextId?.toString() ?? null,
    locked: lockInfo.locked,
    unlockReason: lockInfo.unlockReason ?? null,
  };
}
