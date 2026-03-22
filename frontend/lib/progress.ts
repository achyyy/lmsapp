import api from './apiClient';

let debounceTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Debounced progress save — batches frequent updates (every N seconds of playback)
 * into fewer API calls. Flushes immediately if isCompleted is true.
 */
export function sendProgress(
  videoId: string,
  lastPositionSeconds: number,
  isCompleted: boolean = false,
  delay = 5000
) {
  if (isCompleted) {
    // Flush immediately on completion
    if (debounceTimer) clearTimeout(debounceTimer);
    return api.post(`/progress/videos/${videoId}`, { lastPositionSeconds, isCompleted });
  }

  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    api
      .post(`/progress/videos/${videoId}`, { lastPositionSeconds, isCompleted })
      .catch(console.error);
  }, delay);
}

export async function getVideoProgress(videoId: string) {
  const { data } = await api.get(`/progress/videos/${videoId}`);
  return data.data as { lastPositionSeconds: number; isCompleted: boolean };
}

export async function getSubjectProgress(subjectId: string) {
  const { data } = await api.get(`/progress/subjects/${subjectId}`);
  return data.data as {
    totalVideos: number;
    completedVideos: number;
    percentComplete: number;
    lastVideoId: string | null;
    lastPositionSeconds: number | null;
  };
}
